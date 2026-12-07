// realizar login
import api from "../api.js";

const form = document.querySelector("form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.querySelector("#email").value.trim();
  const senha = document.querySelector("#senha").value;

  try {
    const resposta = await fetch(`${api}/usuarios/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });

    if (!resposta.ok) {
      alert("Email ou senha incorretos");
      return;
    }

    const usuario = await resposta.json();
    localStorage.setItem("token", usuario.token);
    localStorage.setItem("id", usuario.id_user);
    localStorage.setItem("nome", usuario.nome);
    localStorage.setItem("nivel", usuario.nivel);

    window.location.href = "../inicio/inicio.html";
  } catch {
    alert("Não foi possível conectar ao servidor.");
  }
});