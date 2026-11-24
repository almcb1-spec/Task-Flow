import { useMemo } from 'react';
import { TaskCard } from '../components/TaskCard';
import {
  EmptyState,
  Icon,
  MetricCard,
  PageLoader,
  ProgressBar,
  SectionHeading,
} from '../components/ui';
import { useAppData } from '../context/useAppData';
import { formatDate, getGreeting } from '../lib/format';

export function HomePage() {
  const { projects, tasks, loading } = useAppData();
  const pending = tasks.filter((task) => task.status === 'A fazer');
  const inProgress = tasks.filter((task) => task.status === 'Em andamento');
  const completed = tasks.filter((task) => task.status === 'Concluída');
  const projectNames = new Map(projects.map((project) => [project.id, project.nome]));

  const upcomingTasks = useMemo(
    () => tasks
      .filter((task) => task.status !== 'Concluída')
      .slice()
      .sort((left, right) => left.prazo.localeCompare(right.prazo))
      .slice(0, 4),
    [tasks],
  );
  const recentActivity = useMemo(
    () => tasks
      .slice()
      .sort((left, right) => right.dataAtualizacao.localeCompare(left.dataAtualizacao))
      .slice(0, 4),
    [tasks],
  );

  if (loading && projects.length === 0) {
    return <PageLoader label="Preparando seu espaço de trabalho..." />;
  }

  return (
    <div className="page">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow"><Icon name="sparkle" size={15} /> SEU ESPAÇO DE TRABALHO</span>
          <h1>{getGreeting()}, Ana.</h1>
          <p>Um lugar tranquilo para organizar o que importa e acompanhar cada passo do seu grupo.</p>
          <a className="button button--primary" href="#projetos">
            Ver meus projetos <Icon name="arrow" size={17} />
          </a>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="welcome-orbit welcome-orbit--one" />
          <span className="welcome-orbit welcome-orbit--two" />
          <span className="welcome-sun" />
          <span className="welcome-leaf">✳</span>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Resumo das atividades">
        <MetricCard label="Projetos ativos" value={projects.length} caption="que você acompanha" icon="folder" tone="blue" />
        <MetricCard label="Tarefas pendentes" value={pending.length} caption="ainda por começar" icon="clock" tone="gold" />
        <MetricCard label="Em andamento" value={inProgress.length} caption="sendo realizadas" icon="chart" tone="ink" />
        <MetricCard label="Concluídas" value={completed.length} caption="passos finalizados" icon="check" tone="sage" />
      </section>

      <section className="home-section">
        <SectionHeading
          eyebrow="ACOMPANHAMENTO"
          title="Seus projetos"
          description="Retome de onde você parou."
          action={<a className="text-link" href="#projetos">Ver todos <Icon name="arrow" size={15} /></a>}
        />
        {projects.length === 0 ? (
          <EmptyState
            title="Ainda não há projetos por aqui"
            description="Crie um projeto para reunir sua equipe e organizar as tarefas."
            action={<a className="button button--primary" href="#projetos">Criar projeto</a>}
          />
        ) : (
          <div className="project-preview-grid">
            {projects.slice(0, 2).map((project, index) => (
              <a className={`project-preview project-preview--${index + 1}`} href={`#projeto/${project.id}`} key={project.id}>
                <div className="project-preview-top">
                  <span className="project-symbol"><Icon name={index === 0 ? 'grid' : 'sparkle'} size={19} /></span>
                  <span className="project-role">{project.papelAtual}</span>
                </div>
                <h3>{project.nome}</h3>
                <p>{project.descricao}</p>
                <ProgressBar value={project.progresso} />
                <div className="project-preview-bottom">
                  <span>{project.totalTarefas} tarefas</span>
                  <span>Atualizado {formatDate(project.dataAtualizacao)}</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      <div className="home-lower-grid">
        <section className="panel home-list-panel">
          <SectionHeading
            eyebrow="PRÓXIMOS PASSOS"
            title="Tarefas por perto"
            action={<a className="text-link" href="#tarefas">Ver tarefas <Icon name="arrow" size={15} /></a>}
          />
          {upcomingTasks.length === 0 ? (
            <EmptyState title="Tudo em dia" description="Não há tarefas pendentes nos seus projetos." />
          ) : (
            <div className="task-stack">
              {upcomingTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  projectName={projectNames.get(task.projetoId)}
                  compact
                />
              ))}
            </div>
          )}
        </section>

        <section className="panel activity-panel">
          <SectionHeading eyebrow="DO SEU GRUPO" title="Atividade recente" />
          {recentActivity.length === 0 ? (
            <EmptyState title="Sem atividade recente" description="As atualizações das tarefas aparecerão aqui." />
          ) : (
            <ol className="activity-list">
              {recentActivity.map((task, index) => (
                <li className="activity-item" key={task.id}>
                  <span className={`activity-dot activity-dot--${index % 3}`} />
                  <div>
                    <a href={`#projeto/${task.projetoId}`} className="activity-title">{task.titulo}</a>
                    <p>{task.responsavel} · {projectNames.get(task.projetoId) ?? 'Projeto'}</p>
                    <time dateTime={task.dataAtualizacao}>Atualizada em {formatDate(task.dataAtualizacao)}</time>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
