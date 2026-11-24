import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import test, { afterEach, beforeEach } from 'node:test';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/database/connection.js';
import { seedDatabase } from '../src/database/seeders/seed.js';
import { getTaskPriority, isTaskOverdue } from '../src/utils/task-state.js';

let database;
let server;
let baseUrl;

function dateOffsetFromToday(days) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function startServer(currentUserName = 'Ana Lara') {
  const app = createApp({ database, currentUserName });
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
}

async function closeServer() {
  if (!server) {
    return;
  }

  const closed = once(server, 'close');
  server.close();
  await closed;
  server = undefined;
}

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  };
}

beforeEach(async () => {
  database = createDatabase(':memory:');
  seedDatabase(database);
  await startServer();
});

afterEach(async () => {
  await closeServer();
  database.close();
});

test('health e projetos iniciais exibem estado isolado e datas das specs', async () => {
  const health = await request('/health');
  const projects = await request('/projetos');

  assert.deepEqual(health, {
    status: 200,
    body: { status: 'ok', banco: 'conectado' },
  });
  assert.equal(projects.status, 200);
  assert.equal(projects.body.length, 2);
  assert.equal(projects.body[0].id, 'proj-2');

  const mathematics = projects.body.find(({ id }) => id === 'proj-1');
  const science = projects.body.find(({ id }) => id === 'proj-2');

  assert.equal(mathematics.dataCriacao, '2026-05-18T12:00:00.000Z');
  assert.equal(mathematics.papelAtual, 'Líder');
  assert.equal(mathematics.totalTarefas, 2);
  assert.equal(science.dataCriacao, '2026-07-03T12:00:00.000Z');
  assert.equal(science.papelAtual, 'Integrante');
  assert.equal(science.totalTarefas, 3);

  const dashboard = await request('/projetos/proj-1/dashboard');
  assert.equal(dashboard.body.totalTarefas, 2);
  assert.equal(dashboard.body.tarefasPorStatus['A fazer'], 2);
});

test('integrante não administra equipe e só altera status de tarefa própria', async () => {
  await closeServer();
  await startServer('Eduardo Caio');

  const forbidden = await request('/projetos/proj-1/integrantes', {
    method: 'POST',
    body: {
      nome: 'Alana',
      tarefa: { titulo: 'Preparar roteiro', descricao: '', prazo: '2026-12-10' },
    },
  });
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.body.error.code, 'LEADER_REQUIRED');

  const projectEdit = await request('/projetos/proj-1', {
    method: 'PUT',
    body: { nome: 'Alteração indevida' },
  });
  assert.equal(projectEdit.status, 403);
  assert.equal(projectEdit.body.error.code, 'LEADER_REQUIRED');

  const taskEdit = await request('/projetos/proj-1/tarefas/tarefa-matematica-1', {
    method: 'PUT',
    body: { titulo: 'Alteração indevida' },
  });
  assert.equal(taskEdit.status, 403);
  assert.equal(taskEdit.body.error.code, 'LEADER_REQUIRED');

  const taskDelete = await request('/projetos/proj-1/tarefas/tarefa-matematica-1', {
    method: 'DELETE',
    body: { confirmacao: true },
  });
  assert.equal(taskDelete.status, 403);
  assert.equal(taskDelete.body.error.code, 'LEADER_REQUIRED');

  const skippedStatus = await request('/projetos/proj-1/tarefas/tarefa-matematica-1/status', {
    method: 'PATCH',
    body: { status: 'Concluída' },
  });
  assert.equal(skippedStatus.status, 409);
  assert.equal(skippedStatus.body.error.code, 'INVALID_STATUS_TRANSITION');

  const ownTask = await request('/projetos/proj-1/tarefas/tarefa-matematica-1/status', {
    method: 'PATCH',
    body: { status: 'Em andamento' },
  });
  assert.equal(ownTask.status, 200);
  assert.equal(ownTask.body.status, 'Em andamento');
  assert.ok(ownTask.body.dataInicio);

  const otherTask = await request('/projetos/proj-1/tarefas/tarefa-matematica-2/status', {
    method: 'PATCH',
    body: { status: 'Concluída' },
  });
  assert.equal(otherTask.status, 403);
  assert.equal(otherTask.body.error.code, 'TASK_STATUS_CHANGE_DENIED');

  const completed = await request('/projetos/proj-1/tarefas/tarefa-matematica-1/status', {
    method: 'PATCH',
    body: { status: 'Concluída' },
  });
  assert.ok(completed.body.dataConclusao);
  assert.equal(completed.body.prioridade, null);
  const tasksAfterCompletion = await request('/projetos/proj-1/tarefas');
  const completedTask = tasksAfterCompletion.body.find(({ id }) => id === 'tarefa-matematica-1');
  assert.equal(completedTask.status, 'Concluída');
  assert.equal(completedTask.prioridade, null);

  const reopened = await request('/projetos/proj-1/tarefas/tarefa-matematica-1/status', {
    method: 'PATCH',
    body: { status: 'A fazer' },
  });
  assert.equal(reopened.body.dataConclusao, null);

  await closeServer();
  await startServer('Yasmim');
  const inaccessibleProject = await request('/projetos/proj-1');
  const accessibleProject = await request('/projetos/proj-2');
  assert.equal(inaccessibleProject.status, 403);
  assert.equal(accessibleProject.status, 200);
});

test('remoção exige reatribuição e preserva o tamanho mínimo da equipe', async () => {
  const blockedRemoval = await request(
    '/projetos/proj-1/integrantes/integrante-eduardo-matematica',
    { method: 'DELETE', body: { confirmacao: true } },
  );
  assert.equal(blockedRemoval.status, 409);
  assert.equal(blockedRemoval.body.error.code, 'TASKS_REQUIRE_REASSIGNMENT');
  assert.equal(blockedRemoval.body.error.details.tarefas.length, 1);

  const reassigned = await request('/projetos/proj-1/tarefas/tarefa-matematica-1/responsavel', {
    method: 'PATCH',
    body: { responsavelId: 'integrante-giovanna-matematica' },
  });
  assert.equal(reassigned.status, 200);
  assert.equal(reassigned.body.responsavel, 'Giovanna');

  const minimumTeam = await request(
    '/projetos/proj-1/integrantes/integrante-eduardo-matematica',
    { method: 'DELETE', body: { confirmacao: true } },
  );
  assert.equal(minimumTeam.status, 409);
  assert.equal(minimumTeam.body.error.code, 'MINIMUM_TEAM_SIZE');

  const addedMember = await request('/projetos/proj-1/integrantes', {
    method: 'POST',
    body: {
      nome: 'Alana',
      tarefa: { titulo: 'Preparar roteiro', descricao: '', prazo: '2026-12-10' },
    },
  });
  assert.equal(addedMember.status, 201);
  assert.equal(addedMember.body.tarefa.titulo, 'Preparar roteiro');
  assert.equal(addedMember.body.tarefa.responsavelId, addedMember.body.id);

  const removedAfterReassignment = await request(
    '/projetos/proj-1/integrantes/integrante-eduardo-matematica',
    { method: 'DELETE', body: { confirmacao: true } },
  );
  assert.equal(removedAfterReassignment.status, 204);
});

test('criação valida equipe e exclusão confirmada remove projeto e relações', async () => {
  const invalid = await request('/projetos', {
    method: 'POST',
    body: {
      nome: 'Projeto inválido',
      descricao: '',
      integrantes: ['Ana Lara', 'Alana'],
    },
  });
  assert.equal(invalid.status, 400);

  const created = await request('/projetos', {
    method: 'POST',
    body: {
      nome: 'Novo projeto',
      descricao: 'Projeto para validar persistência.',
      integrantes: ['Eduardo Caio', 'Alana'],
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.totalIntegrantes, 3);

  const withoutConfirmation = await request(`/projetos/${created.body.id}`, {
    method: 'DELETE',
  });
  assert.equal(withoutConfirmation.status, 400);

  const deleted = await request(`/projetos/${created.body.id}`, {
    method: 'DELETE',
    body: { confirmacao: true },
  });
  assert.equal(deleted.status, 204);
  assert.equal(database.prepare('SELECT 1 FROM projetos WHERE id = ?').get(created.body.id), undefined);
  assert.equal(
    database.prepare('SELECT 1 FROM integrantes WHERE projeto_id = ?').get(created.body.id),
    undefined,
  );
});

test('projeto aceita usuários por @ e cria tarefas vinculadas a integrantes escolhidos', async () => {
  const created = await request('/projetos', {
    method: 'POST',
    body: {
      nome: 'Projeto com usuários',
      descricao: 'Equipe montada por identificadores.',
      integrantes: ['@larasilva', '@marcos.dev'],
      tarefas: [
        {
          titulo: 'Organizar pesquisa',
          descricao: '',
          responsavel: '@larasilva',
          prazo: '2026-12-10',
        },
        {
          titulo: 'Revisar material',
          descricao: 'Conferir referências.',
          responsavel: 'Ana Lara',
          prazo: '2026-12-12',
        },
      ],
    },
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.totalIntegrantes, 3);
  assert.equal(created.body.totalTarefas, 2);

  const members = await request(`/projetos/${created.body.id}/integrantes`);
  assert.deepEqual(
    members.body.map(({ nome, projetoId }) => ({ nome, projetoId })),
    [
      { nome: 'Ana Lara', projetoId: created.body.id },
      { nome: '@larasilva', projetoId: created.body.id },
      { nome: '@marcos.dev', projetoId: created.body.id },
    ],
  );

  const tasks = await request(`/projetos/${created.body.id}/tarefas`);
  assert.deepEqual(
    tasks.body.map(({ titulo, responsavel, projetoId }) => ({ titulo, responsavel, projetoId })),
    [
      { titulo: 'Organizar pesquisa', responsavel: '@larasilva', projetoId: created.body.id },
      { titulo: 'Revisar material', responsavel: 'Ana Lara', projetoId: created.body.id },
    ],
  );

  const invitedMember = await request(`/projetos/${created.body.id}/integrantes`, {
    method: 'POST',
    body: {
      nome: '@membro.novo',
      tarefa: { titulo: 'Preparar apresentação', descricao: 'Montar os slides.', prazo: '2026-12-11' },
    },
  });
  assert.equal(invitedMember.status, 201);
  assert.equal(invitedMember.body.nome, '@membro.novo');
  assert.equal(invitedMember.body.projetoId, created.body.id);
  assert.equal(invitedMember.body.tarefa.titulo, 'Preparar apresentação');
  assert.equal(invitedMember.body.tarefa.responsavelId, invitedMember.body.id);

  const memberWithoutTask = await request(`/projetos/${created.body.id}/integrantes`, {
    method: 'POST',
    body: { nome: '@sem.tarefa' },
  });
  assert.equal(memberWithoutTask.status, 400);

  const malformedMember = await request(`/projetos/${created.body.id}/integrantes`, {
    method: 'POST',
    body: {
      nome: '@nome inválido',
      tarefa: { titulo: 'Tarefa teste', descricao: '', prazo: '2026-12-10' },
    },
  });
  assert.equal(malformedMember.status, 400);

  const invalidAssignee = await request('/projetos', {
    method: 'POST',
    body: {
      nome: 'Projeto com responsável ausente',
      descricao: '',
      integrantes: ['@larasilva', '@marcos.dev'],
      tarefas: [{
        titulo: 'Tarefa sem integrante',
        descricao: '',
        responsavel: '@nao-convidado',
        prazo: '2026-12-10',
      }],
    },
  });
  assert.equal(invalidAssignee.status, 400);
  assert.equal(invalidAssignee.body.error.code, 'INVALID_ASSIGNEE');
  assert.equal(
    database.prepare('SELECT COUNT(*) AS count FROM projetos WHERE nome = ?')
      .get('Projeto com responsável ausente').count,
    0,
  );
});

test('responsável de outro projeto é rejeitado e exclusão remove todas as relações', async () => {
  const invalidAssignee = await request('/projetos/proj-1/tarefas', {
    method: 'POST',
    body: {
      titulo: 'Tarefa inválida',
      descricao: 'O responsável pertence a outro projeto.',
      responsavelId: 'integrante-alana-ciencias',
      prazo: '2026-12-01',
    },
  });
  assert.equal(invalidAssignee.status, 400);
  assert.equal(invalidAssignee.body.error.code, 'INVALID_ASSIGNEE');
  assert.equal(
    database.prepare('SELECT COUNT(*) AS count FROM tarefas WHERE projeto_id = ?')
      .get('proj-1').count,
    2,
  );

  const deleted = await request('/projetos/proj-1', {
    method: 'DELETE',
    body: { confirmacao: true },
  });
  assert.equal(deleted.status, 204);
  assert.equal(
    database.prepare('SELECT COUNT(*) AS count FROM tarefas WHERE projeto_id = ?')
      .get('proj-1').count,
    0,
  );
  assert.equal(
    database.prepare('SELECT COUNT(*) AS count FROM integrantes WHERE projeto_id = ?')
      .get('proj-1').count,
    0,
  );
});

test('líder cria, edita e exclui tarefas e edita o projeto', async () => {
  const updatedProject = await request('/projetos/proj-1', {
    method: 'PUT',
    body: { nome: 'Matemática revisada', descricao: 'Descrição atualizada.' },
  });
  assert.equal(updatedProject.status, 200);
  assert.equal(updatedProject.body.nome, 'Matemática revisada');

  const createdTask = await request('/projetos/proj-1/tarefas', {
    method: 'POST',
    body: {
      titulo: 'Nova tarefa',
      descricao: 'Descrição da nova tarefa.',
      responsavelId: 'integrante-ana-matematica',
      prazo: dateOffsetFromToday(2),
    },
  });
  assert.equal(createdTask.status, 201);
  assert.equal(createdTask.body.status, 'A fazer');
  assert.equal(createdTask.body.prioridade, 'Média');

  const updatedTask = await request(
    `/projetos/proj-1/tarefas/${createdTask.body.id}`,
    {
      method: 'PUT',
      body: {
        titulo: 'Tarefa atualizada',
        responsavelId: 'integrante-giovanna-matematica',
        prazo: dateOffsetFromToday(6),
      },
    },
  );
  assert.equal(updatedTask.status, 200);
  assert.equal(updatedTask.body.titulo, 'Tarefa atualizada');
  assert.equal(updatedTask.body.responsavel, 'Giovanna');
  assert.equal(updatedTask.body.prazo, dateOffsetFromToday(6));
  assert.equal(updatedTask.body.prioridade, 'Baixa');

  const filteredByComputedPriority = await request(
    `/tarefas?prioridade=Baixa&responsavelId=${updatedTask.body.responsavelId}`,
  );
  assert.ok(filteredByComputedPriority.body.some(({ id }) => id === createdTask.body.id));

  const unconfirmedDelete = await request(
    `/projetos/proj-1/tarefas/${createdTask.body.id}`,
    { method: 'DELETE' },
  );
  assert.equal(unconfirmedDelete.status, 400);

  const deletedTask = await request(
    `/projetos/proj-1/tarefas/${createdTask.body.id}`,
    { method: 'DELETE', body: { confirmacao: true } },
  );
  assert.equal(deletedTask.status, 204);
});

test('filtros globais e relatórios usam dados atuais dos projetos acessíveis', async () => {
  const lateTasks = await request('/tarefas?prioridade=Alta&atrasada=true');
  assert.equal(lateTasks.status, 200);
  assert.equal(lateTasks.body.length, 5);
  assert.ok(lateTasks.body.every((task) => task.atrasada && task.prioridade === 'Alta'));
  assert.ok(lateTasks.body.every((task) => !Object.hasOwn(task, 'urgencia')));

  const removedUrgencyFilter = await request('/tarefas?urgencia=Alta');
  assert.equal(removedUrgencyFilter.status, 400);

  const mathematicsDashboard = await request('/projetos/proj-1/dashboard');
  const sciencesDashboard = await request('/projetos/proj-2/dashboard');
  assert.equal(mathematicsDashboard.body.totalTarefas, 2);
  assert.equal(sciencesDashboard.body.totalTarefas, 3);
  assert.equal(mathematicsDashboard.body.tarefasPorStatus['A fazer'], 2);
  assert.equal(sciencesDashboard.body.tarefasPorStatus['A fazer'], 3);

  const report = await request('/relatorios');
  assert.deepEqual(report.body, {
    projetosAcompanhados: 2,
    totalTarefas: 5,
    tarefasAtrasadas: 5,
    tarefasPorStatus: {
      'A fazer': 5,
      'Em andamento': 0,
      'Concluída': 0,
    },
  });
});

test('atraso só é calculado quando a tarefa não concluída ultrapassou o prazo', () => {
  const today = new Date('2026-03-01T12:00:00.000Z');

  assert.equal(isTaskOverdue('2026-02-28', 'A fazer', today), true);
  assert.equal(isTaskOverdue('2026-03-01', 'A fazer', today), false);
  assert.equal(isTaskOverdue('2026-02-28', 'Concluída', today), false);
});

test('prioridade é calculada pelo prazo: atrasada alta, até 5 dias média, acima de 5 baixa', () => {
  const today = new Date('2026-03-01T12:00:00.000Z');

  assert.equal(getTaskPriority('2026-02-28', today), 'Alta');
  assert.equal(getTaskPriority('2026-03-06', today), 'Média');
  assert.equal(getTaskPriority('2026-03-07', today), 'Baixa');
});

test('dados do banco permanecem após fechar e reabrir a conexão', () => {
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), 'taskflow-db-test-'));
  const databasePath = path.join(temporaryDirectory, 'taskflow.sqlite');
  let persistentDatabase;

  try {
    persistentDatabase = createDatabase(databasePath);
    seedDatabase(persistentDatabase);
    persistentDatabase.prepare(`
      UPDATE projetos SET nome = ? WHERE id = ?
    `).run('Nome persistido', 'proj-1');
    persistentDatabase.close();
    persistentDatabase = undefined;

    persistentDatabase = createDatabase(databasePath);
    const project = persistentDatabase.prepare(
      'SELECT nome FROM projetos WHERE id = ?',
    ).get('proj-1');
    assert.equal(project.nome, 'Nome persistido');
  } finally {
    if (persistentDatabase) {
      persistentDatabase.close();
    }

    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
