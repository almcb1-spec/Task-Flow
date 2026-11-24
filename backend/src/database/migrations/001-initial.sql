CREATE TABLE IF NOT EXISTS projetos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL CHECK (length(trim(nome)) > 0),
  descricao TEXT NOT NULL DEFAULT '',
  lider_id TEXT NOT NULL,
  data_criacao TEXT NOT NULL,
  data_atualizacao TEXT NOT NULL,
  FOREIGN KEY (lider_id) REFERENCES integrantes(id)
    ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE IF NOT EXISTS integrantes (
  id TEXT PRIMARY KEY,
  projeto_id TEXT NOT NULL,
  nome TEXT NOT NULL CHECK (length(trim(nome)) > 0),
  papel TEXT NOT NULL CHECK (papel IN ('Líder', 'Integrante')),
  data_entrada TEXT NOT NULL,
  data_saida TEXT,
  UNIQUE (id, projeto_id),
  FOREIGN KEY (projeto_id) REFERENCES projetos(id)
    ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED
);

CREATE UNIQUE INDEX IF NOT EXISTS integrantes_nome_ativo_por_projeto
  ON integrantes(projeto_id, nome)
  WHERE data_saida IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS integrantes_lider_ativo_por_projeto
  ON integrantes(projeto_id)
  WHERE papel = 'Líder' AND data_saida IS NULL;

CREATE TABLE IF NOT EXISTS tarefas (
  id TEXT PRIMARY KEY,
  projeto_id TEXT NOT NULL,
  titulo TEXT NOT NULL CHECK (length(trim(titulo)) > 0),
  descricao TEXT NOT NULL DEFAULT '',
  responsavel_id TEXT NOT NULL,
  prioridade TEXT NOT NULL DEFAULT 'Média'
    CHECK (prioridade IN ('Baixa', 'Média', 'Alta')),
  status TEXT NOT NULL DEFAULT 'A fazer'
    CHECK (status IN ('A fazer', 'Em andamento', 'Concluída')),
  prazo TEXT NOT NULL,
  data_inicio TEXT,
  data_conclusao TEXT,
  data_criacao TEXT NOT NULL,
  data_atualizacao TEXT NOT NULL,
  FOREIGN KEY (projeto_id) REFERENCES projetos(id) ON DELETE CASCADE,
  FOREIGN KEY (responsavel_id, projeto_id)
    REFERENCES integrantes(id, projeto_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS tarefas_projeto_prazo
  ON tarefas(projeto_id, prazo);

CREATE INDEX IF NOT EXISTS tarefas_responsavel
  ON tarefas(responsavel_id);

CREATE TRIGGER IF NOT EXISTS projeto_deve_referenciar_lider_ativo
BEFORE INSERT ON projetos
WHEN NOT EXISTS (
  SELECT 1 FROM integrantes
  WHERE id = NEW.lider_id
    AND projeto_id = NEW.id
    AND papel = 'Líder'
    AND data_saida IS NULL
)
BEGIN
  SELECT RAISE(ABORT, 'O líder deve ser integrante ativo do mesmo projeto');
END;

CREATE TRIGGER IF NOT EXISTS projeto_deve_referenciar_lider_ativo_ao_atualizar
BEFORE UPDATE OF lider_id ON projetos
WHEN NOT EXISTS (
  SELECT 1 FROM integrantes
  WHERE id = NEW.lider_id
    AND projeto_id = NEW.id
    AND papel = 'Líder'
    AND data_saida IS NULL
)
BEGIN
  SELECT RAISE(ABORT, 'O líder deve ser integrante ativo do mesmo projeto');
END;
