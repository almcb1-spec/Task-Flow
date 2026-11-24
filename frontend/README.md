# Frontend TaskFlow

Aplicação React + TypeScript + Vite para o protótipo TaskFlow.

## Executar localmente

Inicie primeiro o backend, em um terminal:

```powershell
cd ..\backend
npm.cmd install
npm.cmd run dev
```

Em outro terminal, nesta pasta:

```powershell
npm.cmd install
npm.cmd run dev
```

O Vite abre o frontend e encaminha `/api` para `http://localhost:3333`. Para apontar para outra API, configure `VITE_API_URL` (veja `.env.example`).

## Build e lint

```powershell
npm.cmd run build
npm.cmd run lint
```

O frontend usa as rotas hash `#home`, `#dashboard`, `#projetos`, `#novo-projeto`, `#projeto/:id`, `#equipe`, `#tarefas` e `#relatorios`. Em `#novo-projeto`, é possível formar a equipe com nomes ou identificadores `@usuario` e criar tarefas iniciais atribuídas a integrantes selecionados. Os dados são carregados da API; o protótipo não usa dados de tela fictícios.
