CREATE TABLE IF NOT EXISTS usuarios (
  id_user SERIAL PRIMARY KEY,
  nome    VARCHAR(255) NOT NULL,
  email   VARCHAR(255) UNIQUE NOT NULL,
  senha   VARCHAR(255) NOT NULL,
  nivel   INT NOT NULL DEFAULT 1   -- 1 = cliente, 2 = admin
);

CREATE TABLE IF NOT EXISTS agendamentos (
  id_agd      SERIAL PRIMARY KEY,
  id_user     INT REFERENCES usuarios(id_user),
  nome_comp   VARCHAR(255) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  num_pessoas INT NOT NULL CHECK (num_pessoas > 0),
  forma_pag   VARCHAR(50) NOT NULL,
  valor       NUMERIC(10,2) NOT NULL,
  data_inicio DATE NOT NULL,
  data_fim    DATE NOT NULL
);