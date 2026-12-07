import jwt from "jsonwebtoken";

// Cria o token que o front guarda depois do login
export function gerarToken(usuario) {
  return jwt.sign(
    { id_user: usuario.id_user, nivel: usuario.nivel },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
}

// Exige login: bloqueia a rota se não houver token válido
export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Token não enviado" });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado" });
  }
}

// Exige nível 2 (admin). Use sempre depois de autenticar
export function somenteAdmin(req, res, next) {
  if (req.usuario?.nivel !== 2) {
    return res.status(403).json({ erro: "Acesso negado" });
  }
  next();
}