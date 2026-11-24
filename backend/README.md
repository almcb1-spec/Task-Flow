# Backend TaskFlow

API REST em Node.js 22.5+ e Express, com persistência SQLite usando `node:sqlite`.

## Executar

No PowerShell, a partir desta pasta:

```powershell
npm.cmd install
npm.cmd run dev
```

O banco é criado em `data/taskflow.sqlite` e recebe a migração e os dois projetos iniciais na primeira execução. Copie `.env.example` para `.env` para ajustar `PORT`, `DATABASE_PATH` ou `TASKFLOW_USER_NAME`. O caminho relativo do banco é resolvido a partir da pasta de execução.

O cenário inicial segue as datas, projetos, tarefas e integrantes descritos nas specs. As tarefas começam como `A fazer` e usam a data de atualização do projeto como prazo; descrições iniciais ficam vazias. A prioridade é calculada a partir do prazo.

## Identidade e permissões

As specs definem Ana Lara como usuária do protótipo, mas não definem autenticação. Por isso, o servidor usa `TASKFLOW_USER_NAME` (padrão `Ana Lara`) como contexto fixo da instância, sem aceitar identidade informada pelo cliente. As permissões de líder/integrante são verificadas contra a equipe persistida em cada projeto. Isso atende ao protótipo local; não equivale a autenticação e não deve ser exposto como serviço multiusuário.

Novos integrantes informados como `@usuario` são registrados como participantes locais do projeto. Como ainda não há cadastro global, autenticação ou envio de convites, esse identificador não cria uma conta nem permite que outra pessoa entre no protótipo com identidade própria.

## Rotas

- `GET /api/health`
- `GET /api/projetos` e `GET /api/projetos/:id`
- `POST /api/projetos` — `nome`, `descricao`, `integrantes` (2 a 6 nomes ou usuários `@usuario`) e `tarefas` opcional. Cada tarefa inicial recebe `titulo`, `descricao`, `responsavel` (integrante da equipe) e `prazo`; integrantes e tarefas são vinculados ao projeto na mesma transação.
- `PUT /api/projetos/:id` e `DELETE /api/projetos/:id` — exclusão exige `{ "confirmacao": true }`
- `GET /api/projetos/:id/integrantes`
- `POST /api/projetos/:id/integrantes` — `{ "nome": "..." }`; aceita nomes ou usuários `@usuario` não cadastrados em outras equipes
- `DELETE /api/projetos/:id/integrantes/:integranteId` — exige confirmação e nenhuma tarefa atribuída
- `GET /api/projetos/:id/tarefas` e `GET /api/projetos/:id/tarefas/:tarefaId`
- `POST /api/projetos/:id/tarefas` — `titulo`, `descricao`, `responsavelId` e `prazo`
- `PUT /api/projetos/:id/tarefas/:tarefaId`
- `PATCH /api/projetos/:id/tarefas/:tarefaId/responsavel` — `{ "responsavelId": "..." }`
- `PATCH /api/projetos/:id/tarefas/:tarefaId/status` — `{ "status": "Em andamento" }`
- `DELETE /api/projetos/:id/tarefas/:tarefaId` — exige `{ "confirmacao": true }`
- `GET /api/projetos/:id/dashboard`
- `GET /api/tarefas` — tarefas dos projetos acessíveis
- `GET /api/relatorios` — resumo dos projetos acessíveis

Prioridade é calculada automaticamente pelo prazo: tarefa atrasada recebe `Alta`, tarefa com prazo em até 5 dias recebe `Média`, e tarefa com prazo em mais de 5 dias recebe `Baixa`. Tarefas concluídas permanecem na listagem sem prioridade ou atraso. Listagens aceitam filtros combináveis `status`, `prioridade`, `responsavelId`, `prazoDe`, `prazoAte` e `atrasada` (`true`/`false`). O marcador de atraso continua separado do status. Datas de prazo usam `AAAA-MM-DD`. Respostas de erro usam `{ "error": { "code": "...", "message": "...", "details": [] } }`.

## Testes

```powershell
npm.cmd test
```
