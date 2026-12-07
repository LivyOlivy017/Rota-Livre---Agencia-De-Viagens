import api from "../api.js";

document.querySelector("#signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.querySelector("#nome").value.trim();
  const email = document.querySelector("#email").value.trim();
  const senha = document.querySelector("#senha").value;

  try {
    const resposta = await fetch(`${api}/cadastro/user`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha }),
    });

    if (resposta.ok) {
      alert("Cadastrado com sucesso!");
      window.location.href = "../login/login.html";
      return;
    }

    // mostra a mensagem que o servidor mandou (email repetido, senha curta...)
    const { erro } = await resposta.json();
    alert(erro || "Erro ao cadastrar.");
  } catch {
    alert("Não foi possível conectar ao servidor.");
  }
});