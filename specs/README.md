# TaskFlow

Sistema de gestão de projetos e tarefas para grupos escolares.

## Objetivo

Organizar projetos, distribuir tarefas, controlar prazos e acompanhar progresso.

## Tecnologias

- JavaScript.
- TypeScript.
- React.
- CSS.
- HTML.

## Modelo e estética

O sistema possui as entidades Projeto, Integrante e Tarefa. As relações são Projeto 1:N Integrante, Projeto 1:N Tarefa e Integrante 1:N Tarefa (ou Tarefa N:1 Integrante). Cada projeto tem 1 líder e de 2 a 6 integrantes; cada tarefa tem exatamente 1 responsável do próprio projeto.

A interface segue uma estética editorial escolar contemporânea: logo oficial, fundo marfim, superfícies claras, azul acinzentado para ações, azul profundo para textos, verde sálvia para conclusões e amarelo queimado para alertas. Usa tipografia Inter, navegação lateral, painéis translúcidos, bordas finas, sombras discretas e layout responsivo. A home é a entrada principal, com acesso ao dashboard e às demais telas pelo menu.

## Especificação atual das telas

O usuário de demonstração é **Ana Lara**. O cabeçalho apresenta somente seu nome e o avatar `AL`; nenhum cargo aparece junto ao perfil. Os papéis de líder e integrante continuam existindo nas regras do sistema e podem ser apresentados na tela Equipe.

### Home

É a primeira tela aberta. Apresenta saudação, quatro indicadores calculados, projetos recentes, próximas tarefas ordenadas por prazo e atividade recente. Os cards de projeto levam ao detalhe específico, sem usar nomes ou atividades inventados.

### Dashboard

O Dashboard apresenta um bloco separado para cada projeto. Cada bloco possui gráfico ou barra de progresso, percentual, total de tarefas, concluídas, atrasadas e as tarefas pertencentes somente àquele projeto. Não há repetição desnecessária de atalhos para Tarefas.

### Projetos

É uma listagem resumida e ocupa a largura normal do conteúdo. Mostra nome, descrição curta, quantidade de tarefas, percentual e data de atualização. Não mostra a equipe completa nem todas as tarefas. Os projetos são clicáveis e abrem seu detalhe individual.

### Detalhe do projeto

Cada projeto possui sua própria página. Ela mostra descrição, criação, atualização, gráfico de progresso, métricas, tarefas completas com responsável, status, prazo, prioridade calculada e atraso, além da equipe daquele projeto. O líder pode adicionar tarefas e integrantes e remover integrantes, sempre respeitando a reatribuição obrigatória de tarefas. Um integrante comum apenas consulta o conteúdo.

### Equipe

Lista os integrantes de cada projeto e seus papéis. Os dados iniciais usam Ana Lara, Eduardo Caio, Giovanna, Alana, Milena, Luísa e Yasmim; líderes também podem adicionar novos integrantes informando um nome ou `@usuário`.

### Criação de projetos

A ação **Fazer projeto** abre uma página dedicada. O líder pode adicionar de 2 a 6 integrantes por nome ou `@usuário` e, opcionalmente, criar tarefas iniciais com responsável escolhido entre a equipe do projeto. O projeto, os integrantes e as tarefas são salvos juntos; cada tarefa deve apontar para um integrante do mesmo projeto. No protótipo atual, `@usuário` é um identificador local da equipe, não uma conta autenticável nem um convite enviado.

### Tarefas

Lista as tarefas acessíveis e permite filtrar por status, responsável e prioridade. A prioridade é derivada do prazo: Alta para atrasadas; Média quando faltam até 5 dias, incluindo o dia do vencimento; Baixa quando faltam mais de 5 dias. Tarefas concluídas permanecem visíveis sem prioridade, exibindo somente o status de conclusão.

### Relatórios

Cada projeto possui um relatório próprio, com descrição, contagem de tarefas e atrasos, distribuição por status e a lista de tarefas com responsáveis e prioridades. O relatório não inclui integrantes nem bloco de progresso geral.

## Estado inicial dos projetos

Ana Lara participa dos dois projetos:

| Projeto | Data de criação | Última atualização |
| --- | --- | --- |
| Trabalho de Matemática | 18/05/2026 | 15/08/2026 |
| Projeto de Ciências | 03/07/2026 | 20/08/2026 |

As datas são diferentes e devem permanecer visíveis no resumo ou no detalhe. Cada projeto mantém suas próprias tarefas, integrantes, métricas e permissões.

## Regras principais

- Cada projeto possui 1 líder.
- A equipe deve ter de 2 a 6 integrantes, além do líder.
- Integrantes só alteram tarefas próprias.
- O líder pode alterar qualquer tarefa.
- Status fixos: A fazer, Em andamento, Concluída.
- Prioridade calculada pelo prazo: Alta se atrasada, Média se faltam até 5 dias, Baixa se faltam mais de 5 dias.
- Tarefa atrasada é um marcador visual e não um status.

## Como rodar

**Modo mais fácil:** no Explorador de Arquivos, dê dois cliques em `iniciar.bat`, na pasta principal do projeto. Ele abre o backend e o frontend em duas janelas; mantenha ambas abertas e acesse `http://localhost:5173`.

Na primeira execução, se as dependências ainda não estiverem instaladas, abra um terminal em cada pasta e rode `npm.cmd install` uma vez.

Para iniciar manualmente, use dois terminais. No primeiro:

```powershell
cd backend
npm.cmd run dev
```

No segundo:

```powershell
cd frontend
npm.cmd run dev
```

O frontend está implementado em React, TypeScript e Vite. O servidor de desenvolvimento encaminha `/api` para o backend em `http://localhost:3333`.

## API base

- GET /api/health
- GET /api/projetos
- GET /api/projetos/:id
- POST /api/projetos
- PUT /api/projetos/:id
- DELETE /api/projetos/:id
- GET /api/projetos/:id/integrantes
- POST /api/projetos/:id/integrantes
- DELETE /api/projetos/:id/integrantes/:integranteId
- GET /api/projetos/:id/tarefas
- GET /api/projetos/:id/tarefas/:tarefaId
- POST /api/projetos/:id/tarefas
- PUT /api/projetos/:id/tarefas/:tarefaId
- DELETE /api/projetos/:id/tarefas/:tarefaId
- PATCH /api/projetos/:id/tarefas/:tarefaId/responsavel
- PATCH /api/projetos/:id/tarefas/:tarefaId/status
- GET /api/projetos/:id/dashboard
- GET /api/tarefas
- GET /api/relatorios

## Observações

O backend implementa a API descrita nas specs, com persistência SQLite, migração inicial, dados de demonstração e testes automatizados. As instruções de execução, rotas e contratos estão em [backend/README.md](../backend/README.md).
