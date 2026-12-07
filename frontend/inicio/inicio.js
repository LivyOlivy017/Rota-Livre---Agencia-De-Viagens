const btnLogin = document.querySelector("#login-btn");
const btnSair = document.querySelector("#sair-btn");

btnLogin.addEventListener("click", () => {
  window.location.href = "../login/login.html";
});

btnSair.addEventListener("click", () => {
  localStorage.clear();
  window.location.replace("../login/login.html");
});

// logado: mostra só "Sair". Deslogado: mostra só "Login"
if (localStorage.getItem("token")) {
  btnLogin.remove();
} else {
  btnSair.remove();
}

// ---------- Janelas (modais) dos serviços ----------
const dialog = document.querySelector("#dialog");
const tituloModal = document.querySelector("#titulo_modal");
const textoModal = document.querySelector("#texto_modal");
const textoModal2 = document.querySelector("#texto_modal2");
const emojiModal = document.querySelector("#mensagem_emoji_modal");

// chave = id do botão no HTML
const servicos = {
  Pacote: {
    titulo: "Pacotes personalizados",
    texto: "Na Rota Livre, cada viagem é pensada especialmente para você! Com nossos pacotes personalizados, você escolhe o destino, o tipo de hospedagem, os passeios e até o ritmo da sua aventura.",
    texto2: "Seja uma viagem romântica, em família ou com os amigos, nós criamos o roteiro ideal para que você viva experiências únicas e inesquecíveis.",
    emoji: "🌍 Viaje do seu jeito, o destino certo é aquele que combina com você!",
  },
  Reserva: {
    titulo: "Reservas de Hotéis",
    texto: "Com a Rota Livre, você sempre tem o lugar perfeito para descansar depois de um dia incrível de viagem! Trabalhamos com uma ampla rede de hotéis, resorts e pousadas em todo o mundo, garantindo conforto, localização ideal e o melhor custo-benefício.",
    texto2: "Você só precisa escolher o destino, nós cuidamos de todo o resto!",
    emoji: "✈️ Rota Livre: conectando você aos melhores lugares do mundo!",
  },
  Passagens: {
    titulo: "Passagens Aéreas",
    texto: "Garanta sua próxima viagem com quem entende do assunto! Na Rota Livre, encontramos as melhores tarifas de passagens aéreas nacionais e internacionais, sempre buscando conforto, segurança e economia para você.",
    texto2: "Deixe a busca por conta da gente e embarque tranquilo, porque aqui voar bem é o primeiro passo para uma viagem perfeita.",
    emoji: "✈️ Rota Livre: conectando você aos melhores lugares do mundo!",
  },
};

Object.entries(servicos).forEach(([id, conteudo]) => {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    tituloModal.textContent = conteudo.titulo;
    textoModal.textContent = conteudo.texto;
    textoModal2.textContent = conteudo.texto2;
    emojiModal.textContent = conteudo.emoji;
    dialog.showModal();
  });
});

document.querySelector(".fechar").addEventListener("click", () => dialog.close());

// clicar fora da janela também fecha
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});