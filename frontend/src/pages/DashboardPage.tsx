import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import { TaskCard } from '../components/TaskCard';
import {
  EmptyState,
  MetricCard,
  PageLoader,
  ProgressBar,
  SectionHeading,
} from '../components/ui';
import { useAppData } from '../context/useAppData';
import { apiRequest, getErrorMessage } from '../lib/api';
import type { ProjectDashboard, Task } from '../types';

interface DashboardBlock {
  dashboard: ProjectDashboard;
  tasks: Task[];
}

export function DashboardPage() {
  const { projects, loading: projectsLoading, refresh } = useAppData();
  const [blocks, setBlocks] = useState<Record<string, DashboardBlock>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    if (projectsLoading) {
      setLoading(true);
      return () => controller.abort();
    }

    if (projects.length === 0) {
      setBlocks({});
      setError(null);
      setLoading(false);
      return () => controller.abort();
    }

    setLoading(true);
    setError(null);
    Promise.all(projects.map(async (project) => {
      const [dashboard, tasks] = await Promise.all([
        apiRequest<ProjectDashboard>(`/projetos/${project.id}/dashboard`, { signal: controller.signal }),
        apiRequest<Task[]>(`/projetos/${project.id}/tarefas`, { signal: controller.signal }),
      ]);
      return [project.id, { dashboard, tasks }] as const;
    }))
      .then((entries) => {
        if (active) {
          setBlocks(Object.fromEntries(entries));
        }
      })
      .catch((requestError: unknown) => {
        if (active && !controller.signal.aborted) {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [projects, projectsLoading, version]);

  if (projectsLoading && projects.length === 0) {
    return <PageLoader label="Carregando seu dashboard..." />;
  }

  return (
    <div className="page">
      <SectionHeading
        eyebrow="VISÃO POR PROJETO"
        title="Dashboard"
        description="Cada projeto tem seu próprio ritmo. Acompanhe os números sem misturar as equipes."
        action={(
          <button type="button" className="button button--quiet" disabled={loading} onClick={() => {
            void refresh();
            setVersion((current) => current + 1);
          }}>
            Atualizar
          </button>
        )}
      />
      {error && (
        <div className="inline-error" role="alert">
          {error}
          <button type="button" className="text-button" onClick={() => setVersion((current) => current + 1)}>Tentar novamente</button>
        </div>
      )}
      {projects.length === 0 ? (
        <EmptyState title="Nenhum projeto para acompanhar" description="Seus projetos aparecerão aqui assim que você participar de um." />
      ) : loading && Object.keys(blocks).length === 0 ? (
        <PageLoader label="Calculando progresso..." />
      ) : loading ? (
        <PageLoader label="Atualizando dados do dashboard..." />
      ) : (
        <div className="dashboard-stack">
          {projects.map((project) => {
            const block = blocks[project.id];

            if (!block) {
              return null;
            }

            return (
              <section className="dashboard-project panel" key={project.id}>
                <header className="dashboard-project-header">
                  <div>
                    <span className="eyebrow">PROJETO</span>
                    <h2><a href={`#projeto/${project.id}`}>{project.nome}</a></h2>
                    <p>{project.descricao}</p>
                  </div>
                  <span className="dashboard-role">{project.papelAtual}</span>
                </header>
                <div className="dashboard-summary">
                  <div className="dashboard-progress">
                    <div className="progress-ring" style={{ '--progress': `${block.dashboard.progresso}%` } as CSSProperties}>
                      <div><strong>{block.dashboard.progresso}%</strong><span>concluído</span></div>
                    </div>
                    <ProgressBar value={block.dashboard.progresso} label="Progresso do projeto" />
                  </div>
                  <div className="dashboard-metrics">
                    <MetricCard label="Tarefas" value={block.dashboard.totalTarefas} icon="folder" tone="blue" />
                    <MetricCard label="Concluídas" value={block.dashboard.tarefasConcluidas} icon="check" tone="sage" />
                    <MetricCard label="Atrasadas" value={block.dashboard.tarefasAtrasadas.length} icon="clock" tone="gold" />
                  </div>
                </div>
                <div className="dashboard-tasks">
                  <h3>Tarefas deste projeto</h3>
                  {block.tasks.length === 0 ? (
                    <EmptyState title="Nenhuma tarefa cadastrada neste projeto" />
                  ) : (
                    <div className="task-stack">
                      {block.tasks.map((task) => <TaskCard task={task} key={task.id} compact />)}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
