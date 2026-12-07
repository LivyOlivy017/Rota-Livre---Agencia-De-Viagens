import "dotenv/config";
import express from "express";
import cors from "cors";
import sql from "./db.js";
import { CompararHash, CriarHash } from "./utils.js";
import { gerarToken, autenticar, somenteAdmin } from "./auth.js";

const app = express();

// só o seu front pode chamar a API (lista separada por vírgula no .env)
app.use(cors({ origin: process.env.FRONT_ORIGIN.split(",") }));
app.use(express.json());

const emailValido = (e) => typeof e === "string" && e.includes("@") && e.includes(".");




// ---------- Usuários ----------
app.post("/cadastro/user", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome?.trim() || !emailValido(email) || typeof senha !== "string" || senha.length < 6) {
    return res.status(400).json({ erro: "Dados inválidos (senha com no mínimo 6 caracteres)" });
  }

  try {
    const hash = await CriarHash(senha, 10);
    await sql`insert into usuarios(nome, email, senha, nivel) values(${nome.trim()}, ${email}, ${hash}, 1)`;
    return res.status(201).json({ mensagem: "Usuário criado com sucesso" });
  } catch (erro) {
    // 23505 = violação de UNIQUE (email repetido). Veja o schema.sql no passo B12
    if (erro.code === "23505") {
      return res.status(409).json({ erro: "Email já cadastrado" });
    }
    console.error(erro);
    return res.status(500).json({ erro: "Erro ao cadastrar usuário" });
  }
});


// ---------- Login ----------
app.post("/usuarios/login", async (req, res) => {
  const { email, senha } = req.body;

  if (!emailValido(email) || typeof senha !== "string") {
    return res.status(400).json({ erro: "Informe email e senha" });
  }

  const [usuario] = await sql`select id_user, nome, nivel, senha from usuarios where email = ${email}`;

  // mesma mensagem para email ou senha errados (não revela se o email existe)
  if (!usuario || !(await CompararHash(senha, usuario.senha))) {
    return res.status(401).json({ erro: "Email ou senha incorretos" });
  }

  return res.status(200).json({
    token: gerarToken(usuario),
    id_user: usuario.id_user,
    nome: usuario.nome,
    nivel: usuario.nivel,
  });
});





// ---------- Listar usuários (apenas admin) ----------
app.get("/ListarUsers", autenticar, somenteAdmin, async (req, res) => {
  const listar = await sql`SELECT id_user, nome FROM usuarios`;
  return res.status(200).json(listar);
});




// ---------- Agendamentos ----------
const PRECO_POR_HOSPEDE = 150;
const FORMAS_PAG = ["pix", "cartao", "boleto"];

// Valida os dados e CALCULA o valor aqui no servidor
function validarAgendamento(body) {
  const { nome_comp, email, num_pessoas, forma_pag, data_inicio, data_fim } = body;
  const pessoas = Number(num_pessoas);
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }); // aaaa-mm-dd

  if (!nome_comp?.trim() || !emailValido(email)) return { erro: "Nome ou email inválido" };
  if (!Number.isInteger(pessoas) || pessoas < 1) return { erro: "Número de hóspedes inválido" };
  if (!FORMAS_PAG.includes(forma_pag)) return { erro: "Forma de pagamento inválida" };
  if (!data_inicio || !data_fim) return { erro: "Informe as datas" };
  if (data_inicio < hoje) return { erro: "A data de início não pode ser anterior a hoje" };
  if (data_fim < data_inicio) return { erro: "A data final não pode ser anterior à de início" };

  return {
    dados: {
      nome_comp: nome_comp.trim(),
      email,
      pessoas,
      forma_pag,
      data_inicio,
      data_fim,
      valor: pessoas * PRECO_POR_HOSPEDE,
    },
  };
}

// Busca o agendamento e confere se é do usuário logado (ou se é admin)
async function buscarComPermissao(id, usuario) {
  const [agd] = await sql`select * from agendamentos where id_agd = ${id}`;
  if (!agd) return { status: 404, erro: "Agendamento não encontrado" };
  if (agd.id_user !== usuario.id_user && usuario.nivel !== 2) {
    return { status: 403, erro: "Acesso negado" };
  }
  return { agd };
}

app.post("/Criar_Agendamento", autenticar, async (req, res) => {
  const { erro, dados } = validarAgendamento(req.body);
  if (erro) return res.status(400).json({ erro });

  const [novo] = await sql`
    insert into agendamentos(id_user, nome_comp, email, num_pessoas, forma_pag, valor, data_inicio, data_fim)
    values(${req.usuario.id_user}, ${dados.nome_comp}, ${dados.email}, ${dados.pessoas}, ${dados.forma_pag}, ${dados.valor}, ${dados.data_inicio}, ${dados.data_fim})
    returning *`;
  return res.status(201).json(novo);
});

app.put("/Editar_Agendamento/:id", autenticar, async (req, res) => {
  const perm = await buscarComPermissao(req.params.id, req.usuario);
  if (perm.erro) return res.status(perm.status).json({ erro: perm.erro });

  const { erro, dados } = validarAgendamento(req.body);
  if (erro) return res.status(400).json({ erro });

  const [editado] = await sql`
    update agendamentos
    set nome_comp = ${dados.nome_comp}, email = ${dados.email}, num_pessoas = ${dados.pessoas},
        forma_pag = ${dados.forma_pag}, valor = ${dados.valor},
        data_inicio = ${dados.data_inicio}, data_fim = ${dados.data_fim}
    where id_agd = ${req.params.id}
    returning *`;
  return res.status(200).json(editado);
});

app.delete("/Apagar_Agendamento/:id", autenticar, async (req, res) => {
  const perm = await buscarComPermissao(req.params.id, req.usuario);
  if (perm.erro) return res.status(perm.status).json({ erro: perm.erro });

  await sql`delete from agendamentos where id_agd = ${req.params.id}`;
  return res.status(204).send();
});

// Admin vê todos
app.get("/Listar_Agendamentos", autenticar, somenteAdmin, async (req, res) => {
  const listar = await sql`select * from agendamentos order by data_inicio`;
  return res.status(200).json(listar);
});

// Cliente vê só os dele
app.get("/Meus_Agendamentos", autenticar, async (req, res) => {
  const listar = await sql`select * from agendamentos where id_user = ${req.usuario.id_user} order by data_inicio`;
  return res.status(200).json(listar);
});

app.get("/Agendamentos/:id", autenticar, async (req, res) => {
  const perm = await buscarComPermissao(req.params.id, req.usuario);
  if (perm.erro) return res.status(perm.status).json({ erro: perm.erro });
  return res.status(200).json(perm.agd);
});




// captura qualquer erro não tratado e evita derrubar o servidor
app.use((erro, req, res, next) => {
  console.error(erro);
  res.status(500).json({ erro: "Erro interno do servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});