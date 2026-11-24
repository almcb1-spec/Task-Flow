import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { HttpError, transaction } from '../../utils/http-error.js';
import { TASK_STATUSES } from '../../utils/constants.js';
import { getTaskPriority, isTaskOverdue } from '../../utils/task-state.js';
import { schemas, validate, validateDateRange } from '../../validators/schemas.js';

function requireProjectAccess(database, projectId, currentUserName) {
  const project = database.prepare(`
    SELECT p.*, leader.nome AS lider_nome
    FROM projetos p
    JOIN integrantes leader ON leader.id = p.lider_id
    WHERE p.id = ?
  `).get(projectId);

  if (!project) {
    throw new HttpError(404, 'PROJECT_NOT_FOUND', 'Projeto não encontrado.');
  }

  const member = database.prepare(`
    SELECT * FROM integrantes
    WHERE projeto_id = ? AND nome = ? AND data_saida IS NULL
  `).get(projectId, currentUserName);

  if (!member) {
    throw new HttpError(
      403,
      'PROJECT_ACCESS_DENIED',
      'Você não participa deste projeto.',
    );
  }

  return { project, member };
}

function requireLeader(member) {
  if (member.papel !== 'Líder') {
    throw new HttpError(
      403,
      'LEADER_REQUIRED',
      'Somente o líder do projeto pode executar esta operação.',
    );
  }
}

function normalizeMemberName(name) {
  return name.toLocaleLowerCase();
}

function toMember(row) {
  return {
    id: row.id,
    projetoId: row.projeto_id,
    nome: row.nome,
    papel: row.papel,
    dataEntrada: row.data_entrada,
    dataSaida: row.data_saida,
    ativo: row.data_saida === null,
  };
}

function toTask(row) {
  return {
    id: row.id,
    projetoId: row.projeto_id,
    titulo: row.titulo,
    descricao: row.descricao,
    responsavelId: row.responsavel_id,
    responsavel: row.responsavel_nome,
    prioridade: row.status === 'Concluída' ? null : getTaskPriority(row.prazo),
    status: row.status,
    prazo: row.prazo,
    dataInicio: row.data_inicio,
    dataConclusao: row.data_conclusao,
    dataCriacao: row.data_criacao,
    dataAtualizacao: row.data_atualizacao,
    atrasada: isTaskOverdue(row.prazo, row.status),
  };
}

function queryTasks(database, projectIds, filters = {}) {
  if (projectIds.length === 0) {
    return [];
  }

  const conditions = [
    'member.data_saida IS NULL',
    `task.projeto_id IN (${projectIds.map(() => '?').join(', ')})`,
  ];
  const parameters = [...projectIds];

  if (filters.status) {
    conditions.push('task.status = ?');
    parameters.push(filters.status);
  }

  if (filters.responsavelId) {
    conditions.push('task.responsavel_id = ?');
    parameters.push(filters.responsavelId);
  }

  if (filters.prazoDe) {
    conditions.push('task.prazo >= ?');
    parameters.push(filters.prazoDe);
  }

  if (filters.prazoAte) {
    conditions.push('task.prazo <= ?');
    parameters.push(filters.prazoAte);
  }

  const rows = database.prepare(`
    SELECT task.*, member.nome AS responsavel_nome
    FROM tarefas task
    JOIN integrantes member
      ON member.id = task.responsavel_id AND member.projeto_id = task.projeto_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY task.prazo ASC, task.data_criacao ASC, task.id ASC
  `).all(...parameters);

  return rows
    .map((row) => toTask(row))
    .filter((task) => {
      if (filters.prioridade && task.prioridade !== filters.prioridade) {
        return false;
      }

      if (filters.atrasada === 'true' && !task.atrasada) {
        return false;
      }

      if (filters.atrasada === 'false' && task.atrasada) {
        return false;
      }

      return true;
    });
}

function accessibleProjectIds(database, currentUserName) {
  return database.prepare(`
    SELECT project.id
    FROM projetos project
    JOIN integrantes member ON member.projeto_id = project.id
    WHERE member.nome = ? AND member.data_saida IS NULL
    ORDER BY project.data_atualizacao DESC, project.id
  `).all(currentUserName).map(({ id }) => id);
}

function summarizeProject(database, projectId, currentUserName) {
  const { project, member } = requireProjectAccess(database, projectId, currentUserName);
  const members = database.prepare(`
    SELECT * FROM integrantes
    WHERE projeto_id = ? AND data_saida IS NULL
  `).all(projectId);
  const tasks = queryTasks(database, [projectId]);
  const completedTasks = tasks.filter((task) => task.status === 'Concluída').length;

  return {
    id: project.id,
    nome: project.nome,
    descricao: project.descricao,
    liderId: project.lider_id,
    lider: project.lider_nome,
    papelAtual: member.papel,
    dataCriacao: project.data_criacao,
    dataAtualizacao: project.data_atualizacao,
    totalIntegrantes: members.length,
    totalTarefas: tasks.length,
    tarefasConcluidas: completedTasks,
    tarefasAtrasadas: tasks.filter((task) => task.atrasada).length,
    progresso: tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100),
  };
}

function findTask(database, projectId, taskId) {
  const row = database.prepare(`
    SELECT task.*, member.nome AS responsavel_nome
    FROM tarefas task
    JOIN integrantes member
      ON member.id = task.responsavel_id AND member.projeto_id = task.projeto_id
    WHERE task.projeto_id = ? AND task.id = ?
  `).get(projectId, taskId);

  if (!row) {
    throw new HttpError(404, 'TASK_NOT_FOUND', 'Tarefa não encontrada neste projeto.');
  }

  return row;
}

function requireActiveMember(database, projectId, memberId) {
  const member = database.prepare(`
    SELECT * FROM integrantes
    WHERE id = ? AND projeto_id = ? AND data_saida IS NULL
  `).get(memberId, projectId);

  if (!member) {
    throw new HttpError(
      400,
      'INVALID_ASSIGNEE',
      'O responsável deve ser um integrante ativo deste projeto.',
    );
  }

  return member;
}

function updateProjectTimestamp(database, projectId) {
  database.prepare(
    'UPDATE projetos SET data_atualizacao = ? WHERE id = ?',
  ).run(new Date().toISOString(), projectId);
}

function summarizeDashboard(database, projectId) {
  const tasks = queryTasks(database, [projectId]);
  const tasksByStatus = Object.fromEntries(TASK_STATUSES.map((status) => [status, 0]));
  const tasksByAssignee = new Map();

  for (const task of tasks) {
    tasksByStatus[task.status] += 1;
    tasksByAssignee.set(
      task.responsavel,
      (tasksByAssignee.get(task.responsavel) ?? 0) + 1,
    );
  }

  const completedTasks = tasksByStatus['Concluída'];

  return {
    totalTarefas: tasks.length,
    tarefasConcluidas: completedTasks,
    progresso: tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100),
    tarefasAtrasadas: tasks
      .filter((task) => task.atrasada)
      .map(({ id, titulo, prazo, responsavel }) => ({ id, titulo, prazo, responsavel })),
    tarefasPorStatus: tasksByStatus,
    tarefasPorResponsavel: [...tasksByAssignee]
      .map(([nome, quantidade]) => ({ nome, quantidade }))
      .sort((left, right) => left.nome.localeCompare(right.nome, 'pt-BR')),
  };
}

export function createApiRouter({ database, currentUserName }) {
  const router = Router();

  router.get('/health', (request, response) => {
    database.prepare('SELECT 1').get();
    response.json({ status: 'ok', banco: 'conectado' });
  });

  router.get('/projetos', (request, response) => {
    const projects = accessibleProjectIds(database, currentUserName)
      .map((projectId) => summarizeProject(database, projectId, currentUserName));
    response.json(projects);
  });

  router.post('/projetos', (request, response) => {
    const input = validate(schemas.createProject, request.body);

    if (input.integrantes.some((name) => (
      normalizeMemberName(name) === normalizeMemberName(currentUserName)
    ))) {
      throw new HttpError(
        400,
        'DUPLICATE_PROJECT_MEMBER',
        'O líder já faz parte do projeto e não pode ser adicionado novamente.',
      );
    }

    const assignableNames = new Set([
      currentUserName,
      ...input.integrantes,
    ].map(normalizeMemberName));
    const unassignedTasks = input.tarefas
      .filter((task) => !assignableNames.has(normalizeMemberName(task.responsavel)));

    if (unassignedTasks.length > 0) {
      throw new HttpError(
        400,
        'INVALID_ASSIGNEE',
        'Cada tarefa deve ser atribuída a uma pessoa incluída na equipe.',
        { tarefas: unassignedTasks.map(({ titulo, responsavel }) => ({ titulo, responsavel })) },
      );
    }

    const projectId = randomUUID();
    const now = new Date().toISOString();
    const leaderId = randomUUID();
    const memberIds = input.integrantes.map(() => randomUUID());
    const memberIdsByName = new Map([
      [normalizeMemberName(currentUserName), leaderId],
      ...input.integrantes.map((name, index) => [
        normalizeMemberName(name),
        memberIds[index],
      ]),
    ]);

    transaction(database, () => {
      const insertMember = database.prepare(`
        INSERT INTO integrantes (id, projeto_id, nome, papel, data_entrada)
        VALUES (?, ?, ?, ?, ?)
      `);

      insertMember.run(leaderId, projectId, currentUserName, 'Líder', now);
      input.integrantes.forEach((name, index) => {
        insertMember.run(memberIds[index], projectId, name, 'Integrante', now);
      });

      database.prepare(`
        INSERT INTO projetos (id, nome, descricao, lider_id, data_criacao, data_atualizacao)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(projectId, input.nome, input.descricao, leaderId, now, now);

      const insertTask = database.prepare(`
        INSERT INTO tarefas (
          id, projeto_id, titulo, descricao, responsavel_id, prazo,
          data_criacao, data_atualizacao
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const task of input.tarefas) {
        insertTask.run(
          randomUUID(),
          projectId,
          task.titulo,
          task.descricao,
          memberIdsByName.get(normalizeMemberName(task.responsavel)),
          task.prazo,
          now,
          now,
        );
      }
    });

    response.status(201).json(summarizeProject(database, projectId, currentUserName));
  });

  router.get('/projetos/:id', (request, response) => {
    response.json(summarizeProject(database, request.params.id, currentUserName));
  });

  router.put('/projetos/:id', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(member);
    const input = validate(schemas.updateProject, request.body);
    const name = input.nome ?? project.nome;
    const description = input.descricao ?? project.descricao;

    database.prepare(`
      UPDATE projetos
      SET nome = ?, descricao = ?, data_atualizacao = ?
      WHERE id = ?
    `).run(name, description, new Date().toISOString(), project.id);

    response.json(summarizeProject(database, project.id, currentUserName));
  });

  router.delete('/projetos/:id', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(member);
    validate(schemas.confirm, request.body ?? {});

    database.prepare('DELETE FROM projetos WHERE id = ?').run(project.id);
    response.status(204).end();
  });

  router.get('/projetos/:id/integrantes', (request, response) => {
    requireProjectAccess(database, request.params.id, currentUserName);
    const members = database.prepare(`
      SELECT * FROM integrantes
      WHERE projeto_id = ? AND data_saida IS NULL
      ORDER BY CASE papel WHEN 'Líder' THEN 0 ELSE 1 END, nome COLLATE NOCASE
    `).all(request.params.id);
    response.json(members.map(toMember));
  });

  router.post('/projetos/:id/integrantes', (request, response) => {
    const { project, member: actor } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(actor);
    const input = validate(schemas.createMember, request.body);

    if (normalizeMemberName(input.nome) === normalizeMemberName(project.lider_nome)) {
      throw new HttpError(
        409,
        'MEMBER_ALREADY_ACTIVE',
        'O líder já faz parte deste projeto.',
      );
    }

    const memberId = randomUUID();
    const taskId = randomUUID();
    const now = new Date().toISOString();

    transaction(database, () => {
      const alreadyActive = database.prepare(`
        SELECT 1 FROM integrantes
        WHERE projeto_id = ? AND lower(nome) = lower(?) AND data_saida IS NULL
      `).get(project.id, input.nome);

      if (alreadyActive) {
        throw new HttpError(409, 'MEMBER_ALREADY_ACTIVE', 'Este integrante já participa do projeto.');
      }

      const activeMemberCount = database.prepare(`
        SELECT COUNT(*) AS count FROM integrantes
        WHERE projeto_id = ? AND papel = 'Integrante' AND data_saida IS NULL
      `).get(project.id).count;

      if (activeMemberCount >= 6) {
        throw new HttpError(
          409,
          'TEAM_LIMIT_REACHED',
          'O projeto já atingiu o limite de 6 integrantes além do líder.',
        );
      }

      database.prepare(`
        INSERT INTO integrantes (id, projeto_id, nome, papel, data_entrada)
        VALUES (?, ?, ?, 'Integrante', ?)
      `).run(memberId, project.id, input.nome, now);

      database.prepare(`
        INSERT INTO tarefas (
          id, projeto_id, titulo, descricao, responsavel_id, prazo,
          data_criacao, data_atualizacao
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        taskId,
        project.id,
        input.tarefa.titulo,
        input.tarefa.descricao,
        memberId,
        input.tarefa.prazo,
        now,
        now,
      );
      updateProjectTimestamp(database, project.id);
    });

    response.status(201).json({
      ...toMember(database.prepare('SELECT * FROM integrantes WHERE id = ?').get(memberId)),
      tarefa: toTask(findTask(database, project.id, taskId)),
    });
  });

  router.delete('/projetos/:id/integrantes/:integranteId', (request, response) => {
    const { project, member: actor } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(actor);
    validate(schemas.confirm, request.body ?? {});

    const now = new Date().toISOString();

    transaction(database, () => {
      const target = database.prepare(`
        SELECT * FROM integrantes
        WHERE id = ? AND projeto_id = ? AND data_saida IS NULL
      `).get(request.params.integranteId, project.id);

      if (!target) {
        throw new HttpError(404, 'MEMBER_NOT_FOUND', 'Integrante ativo não encontrado no projeto.');
      }

      if (target.papel === 'Líder') {
        throw new HttpError(409, 'CANNOT_REMOVE_LEADER', 'O líder do projeto não pode ser removido.');
      }

      const assignedTasks = database.prepare(`
        SELECT id, titulo FROM tarefas WHERE responsavel_id = ? AND projeto_id = ?
      `).all(target.id, project.id);

      if (assignedTasks.length > 0) {
        throw new HttpError(
          409,
          'TASKS_REQUIRE_REASSIGNMENT',
          'Reatribua as tarefas deste integrante antes de removê-lo.',
          { tarefas: assignedTasks },
        );
      }

      const activeMemberCount = database.prepare(`
        SELECT COUNT(*) AS count FROM integrantes
        WHERE projeto_id = ? AND papel = 'Integrante' AND data_saida IS NULL
      `).get(project.id).count;

      if (activeMemberCount <= 2) {
        throw new HttpError(
          409,
          'MINIMUM_TEAM_SIZE',
          'O projeto precisa manter pelo menos 2 integrantes além do líder.',
        );
      }

      database.prepare(`
        UPDATE integrantes SET data_saida = ?
        WHERE id = ? AND projeto_id = ?
      `).run(now, target.id, project.id);
      updateProjectTimestamp(database, project.id);
    });

    response.status(204).end();
  });

  router.get('/projetos/:id/tarefas', (request, response) => {
    requireProjectAccess(database, request.params.id, currentUserName);
    const filters = validate(schemas.taskFilters, request.query);
    validateDateRange(filters);
    response.json(queryTasks(database, [request.params.id], filters));
  });

  router.get('/projetos/:id/tarefas/:tarefaId', (request, response) => {
    requireProjectAccess(database, request.params.id, currentUserName);
    response.json(toTask(findTask(database, request.params.id, request.params.tarefaId)));
  });

  router.post('/projetos/:id/tarefas', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(member);
    const input = validate(schemas.createTask, request.body);

    const taskId = randomUUID();
    const now = new Date().toISOString();

    transaction(database, () => {
      requireActiveMember(database, project.id, input.responsavelId);
      database.prepare(`
        INSERT INTO tarefas (
          id, projeto_id, titulo, descricao, responsavel_id, prazo,
          data_criacao, data_atualizacao
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        taskId,
        project.id,
        input.titulo,
        input.descricao,
        input.responsavelId,
        input.prazo,
        now,
        now,
      );
      updateProjectTimestamp(database, project.id);
    });

    response.status(201).json(toTask(findTask(database, project.id, taskId)));
  });

  router.put('/projetos/:id/tarefas/:tarefaId', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(member);
    const input = validate(schemas.updateTask, request.body);

    transaction(database, () => {
      const task = findTask(database, project.id, request.params.tarefaId);
      const assigneeId = input.responsavelId ?? task.responsavel_id;
      requireActiveMember(database, project.id, assigneeId);

      database.prepare(`
        UPDATE tarefas
        SET titulo = ?, descricao = ?, responsavel_id = ?, prazo = ?,
            data_atualizacao = ?
        WHERE id = ? AND projeto_id = ?
      `).run(
        input.titulo ?? task.titulo,
        input.descricao ?? task.descricao,
        assigneeId,
        input.prazo ?? task.prazo,
        new Date().toISOString(),
        task.id,
        project.id,
      );
      updateProjectTimestamp(database, project.id);
    });

    response.json(toTask(findTask(database, project.id, request.params.tarefaId)));
  });

  router.patch('/projetos/:id/tarefas/:tarefaId/responsavel', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(member);
    const input = validate(schemas.updateAssignee, request.body);

    transaction(database, () => {
      const task = findTask(database, project.id, request.params.tarefaId);
      requireActiveMember(database, project.id, input.responsavelId);

      database.prepare(`
        UPDATE tarefas SET responsavel_id = ?, data_atualizacao = ?
        WHERE id = ? AND projeto_id = ?
      `).run(input.responsavelId, new Date().toISOString(), task.id, project.id);
      updateProjectTimestamp(database, project.id);
    });

    response.json(toTask(findTask(database, project.id, request.params.tarefaId)));
  });

  router.delete('/projetos/:id/tarefas/:tarefaId', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    requireLeader(member);
    validate(schemas.confirm, request.body ?? {});

    transaction(database, () => {
      findTask(database, project.id, request.params.tarefaId);
      database.prepare(
        'DELETE FROM tarefas WHERE id = ? AND projeto_id = ?',
      ).run(request.params.tarefaId, project.id);
      updateProjectTimestamp(database, project.id);
    });
    response.status(204).end();
  });

  router.patch('/projetos/:id/tarefas/:tarefaId/status', (request, response) => {
    const { project, member } = requireProjectAccess(
      database,
      request.params.id,
      currentUserName,
    );
    const input = validate(schemas.updateStatus, request.body);
    let updatedTask;

    transaction(database, () => {
      const task = findTask(database, project.id, request.params.tarefaId);

      if (member.papel !== 'Líder' && member.id !== task.responsavel_id) {
        throw new HttpError(
          403,
          'TASK_STATUS_CHANGE_DENIED',
          'Integrantes só podem alterar o status das próprias tarefas.',
        );
      }

      const allowedTransitions = {
        'A fazer': ['A fazer', 'Em andamento'],
        'Em andamento': ['A fazer', 'Em andamento', 'Concluída'],
        'Concluída': ['A fazer', 'Em andamento', 'Concluída'],
      };

      if (!allowedTransitions[task.status].includes(input.status)) {
        throw new HttpError(
          409,
          'INVALID_STATUS_TRANSITION',
          `Não é permitido alterar o status de "${task.status}" para "${input.status}".`,
        );
      }

      if (task.status === input.status) {
        updatedTask = task;
        return;
      }

      const now = new Date().toISOString();
      const dataInicio = input.status === 'Em andamento'
        ? task.data_inicio ?? now
        : task.data_inicio;
      const dataConclusao = input.status === 'Concluída' ? now : null;

      database.prepare(`
        UPDATE tarefas
        SET status = ?, data_inicio = ?, data_conclusao = ?, data_atualizacao = ?
        WHERE id = ? AND projeto_id = ?
      `).run(input.status, dataInicio, dataConclusao, now, task.id, project.id);
      updateProjectTimestamp(database, project.id);
      updatedTask = findTask(database, project.id, task.id);
    });

    response.json(toTask(updatedTask));
  });

  router.get('/projetos/:id/dashboard', (request, response) => {
    requireProjectAccess(database, request.params.id, currentUserName);
    response.json(summarizeDashboard(database, request.params.id));
  });

  router.get('/tarefas', (request, response) => {
    const filters = validate(schemas.taskFilters, request.query);
    validateDateRange(filters);
    response.json(queryTasks(
      database,
      accessibleProjectIds(database, currentUserName),
      filters,
    ));
  });

  router.get('/relatorios', (request, response) => {
    const projectIds = accessibleProjectIds(database, currentUserName);
    const tasks = queryTasks(database, projectIds);
    const tasksByStatus = Object.fromEntries(TASK_STATUSES.map((status) => [status, 0]));

    for (const task of tasks) {
      tasksByStatus[task.status] += 1;
    }

    response.json({
      projetosAcompanhados: projectIds.length,
      totalTarefas: tasks.length,
      tarefasAtrasadas: tasks.filter((task) => task.atrasada).length,
      tarefasPorStatus: tasksByStatus,
    });
  });

  return router;
}
