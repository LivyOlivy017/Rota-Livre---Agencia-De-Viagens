import api from "../api.js";

// mostra o destino escolhido na página inicial (?destino=...)
const destino = new URLSearchParams(location.search).get("destino");
if (destino) document.querySelector("#destino").textContent = destino;

const PRECO_POR_HOSPEDE = 150;
const total = document.querySelector("#precoTotal");
const inputHospedes = document.querySelector("#numHospedes");

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Total = hóspedes x preço por hóspede, calculado direto (sem estado acumulado)
function calcularPreco() {
  let numHospedes = parseInt(inputHospedes.value);

  if (isNaN(numHospedes) || numHospedes < 1) {
    numHospedes = 1;
    inputHospedes.value = 1;
  }

  total.innerText = formatarMoeda(numHospedes * PRECO_POR_HOSPEDE);
}

// substitui o oninput="..." que estava no HTML
inputHospedes.addEventListener("input", calcularPreco);
calcularPreco();

document.querySelector("#cadastrarAgendamento").addEventListener("click", async (event) => {
  event.preventDefault();

  // precisa estar logado para agendar
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Faça login para agendar.");
    window.location.href = "../login/login.html";
    return;
  }

  const nome_comp = document.querySelector("#nomep").value.trim();
  const email = document.querySelector("#email").value.trim();
  const num_pessoas = document.querySelector("#numHospedes").value;
  const forma_pag = document.querySelector("#forma_pag").value;
  const data_inicio = document.querySelector("#date_i").value; // aaaa-mm-dd
  const data_fim = document.querySelector("#date_f").value;

  if (!nome_comp || !email || !forma_pag) {
    alert("Preencha nome, email e forma de pagamento.");
    return;
  }
  if (!data_inicio || !data_fim) {
    alert("Informe as datas de início e fim.");
    return;
  }

  // "sv-SE" devolve aaaa-mm-dd no horário local, igual ao formato do input date
  const hoje = new Date().toLocaleDateString("sv-SE");

  if (data_inicio < hoje) {
    alert("A data de início não pode ser anterior a hoje.");
    return;
  }
  if (data_fim < data_inicio) {
    alert("A data final não pode ser anterior à data de início.");
    return;
  }

  try {
    const res = await fetch(`${api}/Criar_Agendamento`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      // o valor NÃO é enviado: o servidor calcula
      body: JSON.stringify({ nome_comp, email, num_pessoas, forma_pag, data_inicio, data_fim }),
    });

    if (res.status === 401) {
      localStorage.clear();
      alert("Sessão expirada. Faça login novamente.");
      window.location.href = "../login/login.html";
      return;
    }

    const dados = await res.json();
    alert(res.ok ? "Agendamento realizado com sucesso!" : dados.erro || "Erro ao realizar agendamento.");
  } catch {
    alert("Não foi possível conectar ao servidor.");
  }
});