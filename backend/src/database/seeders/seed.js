const projects = [
  {
    id: 'proj-1',
    nome: 'Trabalho de Matemática',
    descricao: 'Organização do trabalho de Matemática.',
    liderId: 'integrante-ana-matematica',
    dataCriacao: '2026-05-18T12:00:00.000Z',
    dataAtualizacao: '2026-08-15T12:00:00.000Z',
    integrantes: [
      { id: 'integrante-ana-matematica', nome: 'Ana Lara', papel: 'Líder' },
      { id: 'integrante-eduardo-matematica', nome: 'Eduardo Caio', papel: 'Integrante' },
      { id: 'integrante-giovanna-matematica', nome: 'Giovanna', papel: 'Integrante' },
    ],
    tarefas: [
      {
        id: 'tarefa-matematica-1',
        titulo: 'Revisar exercícios',
        responsavelId: 'integrante-eduardo-matematica',
        prazo: '2026-08-15',
      },
      {
        id: 'tarefa-matematica-2',
        titulo: 'Montar apresentação',
        responsavelId: 'integrante-ana-matematica',
        prazo: '2026-08-20',
      },
    ],
  },
  {
    id: 'proj-2',
    nome: 'Projeto de Ciências',
    descricao: 'Organização do projeto de Ciências.',
    liderId: 'integrante-giovanna-ciencias',
    dataCriacao: '2026-07-03T12:00:00.000Z',
    dataAtualizacao: '2026-08-20T12:00:00.000Z',
    integrantes: [
      { id: 'integrante-giovanna-ciencias', nome: 'Giovanna', papel: 'Líder' },
      { id: 'integrante-ana-ciencias', nome: 'Ana Lara', papel: 'Integrante' },
      { id: 'integrante-alana-ciencias', nome: 'Alana', papel: 'Integrante' },
      { id: 'integrante-milena-ciencias', nome: 'Milena', papel: 'Integrante' },
      { id: 'integrante-luisa-ciencias', nome: 'Luísa', papel: 'Integrante' },
      { id: 'integrante-yasmim-ciencias', nome: 'Yasmim', papel: 'Integrante' },
    ],
    tarefas: [
      {
        id: 'tarefa-ciencias-1',
        titulo: 'Preparar experimento',
        responsavelId: 'integrante-alana-ciencias',
        prazo: '2026-08-20',
      },
      {
        id: 'tarefa-ciencias-2',
        titulo: 'Coletar dados',
        responsavelId: 'integrante-milena-ciencias',
        prazo: '2026-08-20',
      },
      {
        id: 'tarefa-ciencias-3',
        titulo: 'Montar relatório final',
        responsavelId: 'integrante-ana-ciencias',
        prazo: '2026-08-20',
      },
    ],
  },
];

export function seedDatabase(database) {
  if (database.prepare('SELECT 1 FROM projetos LIMIT 1').get()) {
    return;
  }

  database.exec('BEGIN IMMEDIATE');

  try {
    const insertProject = database.prepare(`
      INSERT INTO projetos (id, nome, descricao, lider_id, data_criacao, data_atualizacao)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertMember = database.prepare(`
      INSERT INTO integrantes (id, projeto_id, nome, papel, data_entrada)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insertTask = database.prepare(`
      INSERT INTO tarefas (
        id, projeto_id, titulo, descricao, responsavel_id, prioridade, status,
        prazo, data_criacao, data_atualizacao
      )
      VALUES (?, ?, ?, '', ?, 'Média', 'A fazer', ?, ?, ?)
    `);

    for (const project of projects) {
      for (const member of project.integrantes) {
        insertMember.run(
          member.id,
          project.id,
          member.nome,
          member.papel,
          project.dataCriacao,
        );
      }

      insertProject.run(
        project.id,
        project.nome,
        project.descricao,
        project.liderId,
        project.dataCriacao,
        project.dataAtualizacao,
      );

      for (const task of project.tarefas) {
        insertTask.run(
          task.id,
          project.id,
          task.titulo,
          task.responsavelId,
          task.prazo,
          project.dataCriacao,
          project.dataAtualizacao,
        );
      }
    }

    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}
