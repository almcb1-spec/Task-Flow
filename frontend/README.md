# Frontend TaskFlow

Aplicação React + TypeScript + Vite para o protótipo TaskFlow.

O Vite abre o frontend e encaminha `/api` para `http://localhost:3333`. Para apontar para outra API, configure `VITE_API_URL` (veja `.env.example`).

## Build e lint

```powershell
npm.cmd run build
npm.cmd run lint
```

O frontend usa as rotas hash `#home`, `#dashboard`, `#projetos`, `#novo-projeto`, `#projeto/:id`, `#equipe`, `#tarefas` e `#relatorios`. Em `#novo-projeto`, é possível formar a equipe com nomes ou identificadores `@usuario` e criar tarefas iniciais atribuídas a integrantes selecionados. Os dados são carregados da API; o protótipo não usa dados de tela fictícios.
