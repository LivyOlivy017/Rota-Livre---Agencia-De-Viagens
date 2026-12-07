# Rota Livre

Sistema web de agência de viagens: o cliente cria uma conta, faz login e agenda a hospedagem em um destino, escolhendo datas, número de hóspedes e forma de pagamento. A API valida tudo no servidor, calcula o valor do pedido e só deixa cada usuário mexer nos próprios agendamentos.

<!-- Adicione prints do projeto em uma pasta docs/ e descomente as linhas abaixo:
![Tela de login](docs/login.png)
![Tela de agendamento](docs/agendamento.png)
-->

## Funcionalidades

- Cadastro de usuários com senha criptografada (bcrypt)
- Login com token JWT (expira em 2 horas)
- Página inicial com destinos em destaque e serviços
- Agendamento com cálculo automático do total (R$ 150,00 por hóspede)
- Validação dos dados no servidor: e-mail, número de hóspedes, forma de pagamento e datas
- Permissões por nível de acesso: o cliente vê e edita só os próprios agendamentos; o admin vê todos
- Rotas protegidas por token e CORS restrito ao endereço do front-end

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Back-end | Node.js, Express 5, PostgreSQL (biblioteca `postgres`), bcrypt, jsonwebtoken, dotenv, cors |
| Front-end | HTML, CSS e JavaScript puro (módulos ES) |
| Banco de dados | PostgreSQL |

## Estrutura do projeto

```text
rota-livre/
├── Back/
│   ├── app.js            # rotas da API
│   ├── auth.js           # geração do token e middlewares de acesso
│   ├── db.js             # conexão com o PostgreSQL
│   ├── utils.js          # funções de hash de senha
│   ├── schema.sql        # criação das tabelas
│   └── .env.example      # modelo das variáveis de ambiente
└── Front/
    ├── api.js            # endereço da API
    ├── login/
    ├── cadastro/
    ├── senha/
    └── Agendamento/
        └── inicio/       # página inicial
```

## Como rodar localmente

### Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL instalado e rodando
- Extensão **Live Server** do VS Code (ou outro servidor estático para o front-end)

### 1. Clonar o repositório

```bash
git clone https://github.com/LivyOlivy017/rota-livre.git
cd rota-livre
```

### 2. Criar o banco de dados

Crie um banco no PostgreSQL e rode o script das tabelas:

```bash
psql -U seu_usuario -d nome_do_banco -f Back/schema.sql
```

### 3. Configurar e iniciar a API

```bash
cd Back
npm install
cp .env.example .env
```

Abra o arquivo `.env` e preencha os valores:

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `DATABASE_URL` | Endereço de conexão do PostgreSQL | `postgres://usuario:senha@localhost:5432/rotalivre` |
| `JWT_SECRET` | Frase longa e aleatória usada para assinar os tokens | `uma-frase-longa-e-dificil-de-adivinhar` |
| `FRONT_ORIGIN` | Endereços do front liberados no CORS, separados por vírgula | `http://127.0.0.1:5501,http://localhost:5501` |
| `PORT` | Porta da API | `3000` |

Inicie o servidor:

```bash
npm run dev
```

A API fica em `http://localhost:3000`.

### 4. Abrir o front-end

Abra o arquivo `Front/login/login.html` com o Live Server (porta **5501**, a mesma configurada em `FRONT_ORIGIN`). Se a API estiver em outro endereço, altere o valor em `Front/api.js`.

### Criar um usuário administrador

Todo cadastro novo entra com nível 1 (cliente). Para tornar um usuário admin, rode no banco e faça login novamente (o nível vai dentro do token):

```sql
UPDATE usuarios SET nivel = 2 WHERE email = 'seu@email.com';
```

## Rotas da API

As rotas que exigem login esperam o cabeçalho `Authorization: Bearer <token>`, devolvido pelo login.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/cadastro/user` | Público | Cria um usuário (`nome`, `email`, `senha` com no mínimo 6 caracteres) |
| POST | `/usuarios/login` | Público | Devolve `token`, `id_user`, `nome` e `nivel` |
| GET | `/ListarUsers` | Admin | Lista os usuários |
| POST | `/Criar_Agendamento` | Logado | Cria um agendamento; o valor é calculado pelo servidor |
| GET | `/Meus_Agendamentos` | Logado | Lista os agendamentos do usuário logado |
| GET | `/Agendamentos/:id` | Dono ou admin | Busca um agendamento |
| PUT | `/Editar_Agendamento/:id` | Dono ou admin | Edita um agendamento |
| DELETE | `/Apagar_Agendamento/:id` | Dono ou admin | Apaga um agendamento |
| GET | `/Listar_Agendamentos` | Admin | Lista todos os agendamentos |

Exemplo de login:

```bash
curl -X POST http://localhost:3000/usuarios/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seu@email.com","senha":"123456"}'
```

## Decisões técnicas

- **Preço calculado no servidor.** O front mostra o total para o usuário, mas não envia o valor. Quem define o preço é a API, então ninguém consegue alterá-lo pelo navegador.
- **Autorização pelo token, não pelo `localStorage`.** O nível de acesso do usuário vem assinado dentro do JWT. O `localStorage` só controla o que aparece na tela.
- **Mensagem única para falha de login.** E-mail inexistente e senha errada devolvem a mesma resposta, para não revelar quais e-mails estão cadastrados.
- **Consultas parametrizadas.** Todas as queries usam a sintaxe de template da biblioteca `postgres`, que protege contra SQL injection.

## Próximos passos

- [ ] Tela "Meus agendamentos" para o cliente
- [ ] Painel de administração
- [ ] Tabela de destinos no banco, em vez de destinos fixos no HTML
- [ ] Recuperação de senha por e-mail
- [ ] Verificação de disponibilidade e status do agendamento (pendente, confirmado, cancelado)
- [ ] Testes automatizados na API
- [ ] Deploy da API e do front-end

## Autora

**Livia Oliveira**
GitHub: [@LivyOlivy017](https://github.com/LivyOlivy017)
# Rota-Livre---Agencia-De-Viagens
