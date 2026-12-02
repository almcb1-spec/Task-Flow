# Diário de desenvolvimento — 24/11/2026

## Objetivo

Registrar o backend e o frontend gerados para o TaskFlow, seguindo as telas, regras e identidade visual descritas em `specs/`. Este registro complementa o diário anterior, `history/20261021_projeto.md`, que descreve a estrutura inicial do projeto.

## Etapa 1 — Concluir o backend

A API foi ampliada para atender às operações de projetos, integrantes e tarefas, com regras de acesso por papel e validação de dados. Os principais arquivos gerados ou atualizados são:

- `backend/src/app.js` e `backend/src/server.js`: configuração Express, inicialização da API e encerramento da conexão com o banco.
- `backend/src/database/connection.js`: conexão SQLite e execução da migração inicial.
- `backend/src/database/migrations/001-initial.sql`: tabelas e relações persistentes do sistema.
- `backend/src/database/seeders/seed.js`: dados iniciais dos projetos e suas equipes e tarefas.
- `backend/src/services/routes/api.js`: endpoints de projetos, integrantes, tarefas, dashboard e relatórios.
- `backend/src/middlewares/`, `backend/src/validators/` e `backend/src/utils/`: tratamento de erros, validação e regras auxiliares.
- `backend/tests/api.test.js`: testes automatizados para rotas, permissões, filtros, regras e persistência.
- `backend/README.md` e `backend/.env.example`: instruções de execução e configuração.

O banco usa SQLite por meio do `node:sqlite` nativo do Node.js. O servidor usa `TASKFLOW_USER_NAME` como contexto fixo da pessoa usuária, com `Ana Lara` como padrão. Como as specs não definem autenticação, esse contexto serve para o protótipo local e não substitui autenticação multiusuário.

As specs também não determinam os valores iniciais de status, prioridade e prazo das tarefas. Para o seed, as tarefas começam como `A fazer`, com prioridade `Média` e prazo na data de atualização do projeto; essa decisão está documentada no README do backend.

## Etapa 2 — Criar o frontend

Foi criada a aplicação em `frontend/`, com React, TypeScript e Vite. O frontend consulta a API e não depende de dados fictícios incorporados às telas. O proxy do Vite encaminha as chamadas `/api` ao backend local.

As telas implementadas são:

- **Home:** resumo dos indicadores, projetos, próximas tarefas e atividade derivada dos dados disponíveis.
- **Dashboard:** acompanhamento separado para cada projeto.
- **Projetos:** lista resumida e acesso aos detalhes.
- **Detalhe do projeto:** descrição, datas, progresso, tarefas e equipe; ações administrativas seguem o papel retornado pela API.
- **Equipe:** integrantes e papéis por projeto.
- **Tarefas:** lista com filtros por status, responsável e urgência.
- **Relatórios:** distribuição por status e indicadores calculados.

Também foram implementados navegação por hash, componentes compartilhados, formulários e ações para projetos, tarefas e integrantes, além de layout responsivo seguindo a identidade visual descrita nas specs.

Arquivos principais:

- `frontend/src/App.tsx`: navegação e composição das páginas.
- `frontend/src/context/` e `frontend/src/lib/`: estado compartilhado e comunicação com a API.
- `frontend/src/components/`: estrutura visual, componentes de interface e cartões de tarefa.
- `frontend/src/pages/`: páginas do sistema.
- `frontend/src/index.css`: estilos e comportamento responsivo.
- `frontend/vite.config.ts`: configuração do Vite e proxy para a API.
- `frontend/README.md` e `frontend/.env.example`: instruções de execução e configuração.

## Etapa 3 — Validar a implementação

Foram executados os seguintes comandos:

```powershell
cd frontend
npm.cmd run build
npm.cmd run lint

cd ..\backend
npm.cmd test
```

Resultados registrados:

- Build de produção do frontend concluído.
- Lint do frontend concluído sem avisos.
- Os 9 testes automatizados do backend passaram.
- A aplicação foi aberta no navegador com a API local em execução para conferir Home, Dashboard, Projetos, detalhe do projeto, Equipe, Tarefas e Relatórios.

## Como executar

Na pasta raiz, na primeira execução:

```powershell
npm.cmd install
```

Depois, iniciar backend e frontend juntos:

```powershell
npm.cmd run dev
```

Atualização posterior: a inicialização passou a ser feita pela raiz com o script único acima. Os mesmos comandos continuam válidos dentro de cada pasta para uso específico, mas não são necessários no fluxo normal.

O frontend exige Node.js 22.12 ou superior. O backend usa `node:sqlite` e exige Node.js 22.5 ou superior.

## Observações e limitações

- Não há autenticação multiusuário especificada ou implementada; `TASKFLOW_USER_NAME` seleciona o contexto fixo de uma instância do protótipo.
- A atividade recente da Home é derivada de atualizações de tarefas; o backend não registra um histórico de eventos nem o ator de cada alteração.
- Valores iniciais de status, prioridade e prazo foram definidos para o seed porque não estavam determinados nas specs.
- Os detalhes de instalação, configuração e API estão em `backend/README.md` e `frontend/README.md`.
