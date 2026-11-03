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

Cada projeto possui sua própria página. Ela mostra descrição, criação, atualização, gráfico de progresso, métricas, tarefas completas com responsável, status, prazo, urgência e atraso, além da equipe daquele projeto. O líder pode adicionar tarefas e integrantes e remover integrantes, sempre respeitando a reatribuição obrigatória de tarefas. Um integrante comum apenas consulta o conteúdo.

### Equipe

Lista os integrantes reais de cada projeto e seus papéis. Os nomes usados são Ana Lara, Eduardo Caio, Giovanna, Alana, Milena, Luísa e Yasmim, conforme o cadastro do projeto.

### Tarefas

Lista as tarefas acessíveis e permite filtrar por status, responsável e urgência. A urgência é derivada do prazo: Alta para atrasadas ou com até 9 dias; Média entre 10 e 15 dias; Baixa acima de 15 dias. Isso não altera o status fixo da tarefa.

### Relatórios

Mostra a distribuição das tarefas por status e indicadores calculados de projetos acompanhados e tarefas atrasadas.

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
- Prioridade fixa: Baixa, Média, Alta.
- Tarefa atrasada é um marcador visual e não um status.

## Como rodar

```bash
npm install
npm run dev
```

## API base

- GET /api/projetos
- GET /api/projetos/:id
- POST /api/projetos
- PUT /api/projetos/:id
- DELETE /api/projetos/:id
- GET /api/projetos/:id/integrantes
- POST /api/projetos/:id/integrantes
- DELETE /api/projetos/:id/integrantes/:integranteId
- GET /api/projetos/:id/tarefas
- POST /api/projetos/:id/tarefas
- PATCH /api/projetos/:id/tarefas/:tarefaId/status
- GET /api/projetos/:id/dashboard

## Observações

Este projeto ainda está em estrutura inicial de backend e segue os requisitos definidos no briefing e nos documentos de requisitos/design/tasks.
