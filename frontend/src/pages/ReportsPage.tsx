import { useEffect, useState } from 'react';
import { TaskCard } from '../components/TaskCard';
import { EmptyState, MetricCard, PageLoader, SectionHeading } from '../components/ui';
import { useAppData } from '../context/useAppData';
import { apiRequest, getErrorMessage } from '../lib/api';
import type { Task, TaskStatus } from '../types';

interface ProjectReport {
  id: string;
  nome: string;
  descricao: string;
  tasks: Task[];
}

const statusOrder: TaskStatus[] = ['A fazer', 'Em andamento', 'Concluída'];

export function ReportsPage() {
  const { projects, loading: projectsLoading } = useAppData();
  const [reports, setReports] = useState<ProjectReport[]>([]);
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
      setReports([]);
      setError(null);
      setLoading(false);
      return () => controller.abort();
    }

    setLoading(true);
    setError(null);
    Promise.all(projects.map(async (project) => {
      const tasks = await apiRequest<Task[]>(`/projetos/${project.id}/tarefas`, { signal: controller.signal });
      return {
        id: project.id,
        nome: project.nome,
        descricao: project.descricao,
        tasks,
      };
    }))
      .then((result) => {
        if (active) setReports(result);
      })
      .catch((requestError: unknown) => {
        if (active && !controller.signal.aborted) {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [projects, projectsLoading, version]);

  return (
    <div className="page">
      <SectionHeading
        eyebrow="DADOS DOS SEUS PROJETOS"
        title="Relatórios"
        description="Acompanhe tarefas e status separadamente em cada projeto."
        action={(
          <button type="button" className="button button--quiet" disabled={loading} onClick={() => setVersion((current) => current + 1)}>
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
      {projectsLoading || (loading && reports.length === 0) ? (
        <PageLoader label="Calculando relatórios..." />
      ) : projects.length === 0 ? (
        <EmptyState title="Nenhum dado para mostrar" description="Relatórios aparecem quando você participa de um projeto." />
      ) : loading ? (
        <PageLoader label="Atualizando relatórios..." />
      ) : (
        <div className="dashboard-stack">
          {reports.map((report) => {
            const counts: Record<TaskStatus, number> = {
              'A fazer': 0,
              'Em andamento': 0,
              'Concluída': 0,
            };
            report.tasks.forEach((task) => {
              counts[task.status] += 1;
            });
            const maximum = Math.max(1, ...statusOrder.map((status) => counts[status]));

            return (
              <section className="panel reports-panel" key={report.id}>
                <header className="reports-panel-heading">
                  <div>
                    <span className="eyebrow">RELATÓRIO DO PROJETO</span>
                    <h2><a href={`#projeto/${report.id}`}>{report.nome}</a></h2>
                    <p>{report.descricao || 'Sem descrição.'}</p>
                  </div>
                </header>

                <div className="metrics-grid reports-metrics">
                  <MetricCard label="Tarefas" value={report.tasks.length} icon="folder" tone="ink" />
                  <MetricCard label="Atrasadas" value={report.tasks.filter((task) => task.atrasada).length} caption="não concluídas" icon="clock" tone="gold" />
                </div>

                <section className="reports-section">
                  <h3>Tarefas por status</h3>
                  <div className="status-distribution">
                    {statusOrder.map((status) => (
                      <div className={`distribution-row distribution-row--${status === 'Concluída' ? 'done' : status === 'Em andamento' ? 'progress' : 'todo'}`} key={status}>
                        <div className="distribution-label"><span>{status}</span><strong>{counts[status]}</strong></div>
                        <div className="distribution-track" role="progressbar" aria-label={`${status}: ${counts[status]}`} aria-valuenow={counts[status]} aria-valuemin={0} aria-valuemax={report.tasks.length || 1}>
                          <span style={{ width: `${(counts[status] / maximum) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="reports-section">
                  <h3>Tarefas e responsáveis</h3>
                  {report.tasks.length === 0 ? (
                    <EmptyState title="Nenhuma tarefa cadastrada neste projeto." />
                  ) : (
                    <div className="task-stack">
                      {report.tasks.map((task) => <TaskCard task={task} key={task.id} />)}
                    </div>
                  )}
                </section>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
