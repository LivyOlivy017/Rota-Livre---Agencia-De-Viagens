import bcrypt from "bcrypt";

// Transforma a senha de texto em hash
export function CriarHash(senha, salts = 10) {
  return bcrypt.hash(senha, salts);
}

// Compara a senha digitada com o hash salvo (retorna true ou false)
export function CompararHash(senha, hash) {
  return bcrypt.compare(senha, hash);
}