import { useEffect, useMemo, useState } from 'react';
import { TaskCard } from '../components/TaskCard';
import { TaskForm, type TaskFormValues } from '../components/TaskForm';
import { Alert, EmptyState, Icon, Modal, PageLoader, SectionHeading } from '../components/ui';
import { useAppData } from '../context/useAppData';
import { apiRequest, getErrorMessage } from '../lib/api';
import type { Member, Task, TaskPriority, TaskStatus } from '../types';

const taskStatuses: TaskStatus[] = ['A fazer', 'Em andamento', 'Concluída'];
const priorities: TaskPriority[] = ['Alta', 'Média', 'Baixa'];

export function TasksPage() {
  const { projects, tasks: knownTasks, loading: projectsLoading, refresh } = useAppData();
  const [status, setStatus] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [tasks, setTasks] = useState<Task[]>(knownTasks);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formProjectId, setFormProjectId] = useState('');
  const [formMembers, setFormMembers] = useState<Member[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (assignee) params.set('responsavelId', assignee);
    if (priority) params.set('prioridade', priority);
    return params.toString();
  }, [status, assignee, priority]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    apiRequest<Task[]>(`/tarefas${query ? `?${query}` : ''}`, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) {
          setTasks(result);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [query, version]);

  useEffect(() => {
    if (!showForm || !formProjectId) {
      setFormMembers([]);
      return;
    }

    const controller = new AbortController();
    setMembersLoading(true);
    apiRequest<Member[]>(`/projetos/${formProjectId}/integrantes`, { signal: controller.signal })
      .then((members) => {
        if (!controller.signal.aborted) {
          setFormMembers(members);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setMembersLoading(false);
      });

    return () => controller.abort();
  }, [showForm, formProjectId]);

  const responsibleOptions = useMemo(() => {
    const people = new Map<string, string>();
    knownTasks.forEach((task) => people.set(task.responsavelId, task.responsavel));
    return [...people.entries()].sort((left, right) => left[1].localeCompare(right[1], 'pt-BR'));
  }, [knownTasks]);
  const projectNames = useMemo(
    () => new Map(projects.map((project) => [project.id, project.nome])),
    [projects],
  );
  const visibleTasks = useMemo(
    () => projectFilter ? tasks.filter((task) => task.projetoId === projectFilter) : tasks,
    [projectFilter, tasks],
  );

  async function changeStatus(task: Task, nextStatus: TaskStatus) {
    setError(null);
    try {
      await apiRequest(`/projetos/${task.projetoId}/tarefas/${task.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await refresh();
      setVersion((current) => current + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function saveTask(values: TaskFormValues): Promise<boolean> {
    if (!formProjectId) {
      setError('Selecione um projeto para vincular a tarefa.');
      return false;
    }
    setError(null);
    try {
      await apiRequest(
        editingTask
          ? `/projetos/${formProjectId}/tarefas/${editingTask.id}`
          : `/projetos/${formProjectId}/tarefas`,
        {
          method: editingTask ? 'PUT' : 'POST',
          body: values,
        },
      );
      await refresh();
      setVersion((current) => current + 1);
      setShowForm(false);
      setEditingTask(null);
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    }
  }

  async function deleteTask(task: Task) {
    if (!window.confirm(`Excluir a tarefa "${task.titulo}"? Esta ação não pode ser desfeita.`)) return;
    setError(null);
    try {
      await apiRequest(`/projetos/${task.projetoId}/tarefas/${task.id}`, {
        method: 'DELETE',
        body: { confirmacao: true },
      });
      await refresh();
      setVersion((current) => current + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  function canChangeTask(task: Task) {
    const project = projects.find((item) => item.id === task.projetoId);
    return project?.papelAtual === 'Líder' || task.responsavel === 'Ana Lara';
  }

  function openEditForm(task: Task) {
    setEditingTask(task);
    setFormProjectId(task.projetoId);
    setShowForm(true);
  }

  const noProjects = !projectsLoading && projects.length === 0;
  const activeFilters = status || assignee || priority || projectFilter;

  return (
    <div className="page">
      <SectionHeading
        eyebrow="EXECUÇÃO DO GRUPO"
        title="Tarefas"
        description="Filtre e acompanhe as atividades. A prioridade é alta se atrasada, média até 5 dias do prazo e baixa acima disso."
      />
      <section className="filter-bar panel" aria-label="Filtros de tarefas">
        <div className="filter-title"><Icon name="search" size={17} /><span>Filtrar por</span></div>
        <label className="filter-field">
          <span>Projeto</span>
          <select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}>
            <option value="">Todos os projetos</option>
            {projects.map((project) => <option value={project.id} key={project.id}>{project.nome}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Todos os status</option>
            {taskStatuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>Responsável</span>
          <select value={assignee} onChange={(event) => setAssignee(event.target.value)}>
            <option value="">Todas as pessoas</option>
            {responsibleOptions.map(([id, name]) => <option value={id} key={id}>{name}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>Prioridade</span>
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="">Todas as prioridades</option>
            {priorities.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        {activeFilters && (
          <button type="button" className="text-button clear-filters" onClick={() => {
            setStatus('');
            setAssignee('');
            setPriority('');
            setProjectFilter('');
          }}>
            Limpar
          </button>
        )}
      </section>

      {error && <Alert onDismiss={() => setError(null)}>{error}</Alert>}
      {loading && tasks.length === 0 ? (
        <PageLoader label="Buscando tarefas..." />
      ) : noProjects ? (
        <EmptyState title="Nenhuma tarefa disponível" description="Você precisa participar de um projeto para ver as tarefas." />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title={knownTasks.length === 0 ? 'Nenhuma tarefa cadastrada' : 'Nenhuma tarefa encontrada'}
          description={knownTasks.length === 0 ? 'Quando os projetos tiverem tarefas, elas aparecerão aqui.' : 'Tente ajustar os filtros para encontrar outras tarefas.'}
        />
      ) : (
        <div className="task-stack task-stack--page">
          {visibleTasks.map((task) => {
            const project = projects.find((item) => item.id === task.projetoId);
            const canManage = project?.papelAtual === 'Líder';
            return (
              <TaskCard
                key={task.id}
                task={task}
                projectName={projectNames.get(task.projetoId)}
                canChangeStatus={canChangeTask(task)}
                canManage={canManage}
                onStatusChange={changeStatus}
                onEdit={openEditForm}
                onDelete={(selectedTask) => void deleteTask(selectedTask)}
              />
            );
          })}
        </div>
      )}
      {!loading && visibleTasks.length > 0 && (
        <p className="results-caption">{visibleTasks.length} {visibleTasks.length === 1 ? 'tarefa encontrada' : 'tarefas encontradas'}</p>
      )}

      {showForm && (
        <Modal
          title="Editar tarefa"
          description="Atualize os dados da tarefa e o responsável; a prioridade é calculada pelo prazo."
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        >
          {error && <Alert onDismiss={() => setError(null)}>{error}</Alert>}
          {membersLoading ? (
            <PageLoader label="Carregando integrantes..." />
          ) : formMembers.length === 0 ? (
            <EmptyState title="Não foi possível carregar a equipe" description="Feche e tente abrir o formulário novamente." />
          ) : (
            <TaskForm
              key={editingTask?.id ?? `new-${formProjectId}`}
              task={editingTask}
              members={formMembers}
              onClose={() => {
                setShowForm(false);
                setEditingTask(null);
              }}
              onSave={saveTask}
            />
          )}
        </Modal>
      )}
    </div>
  );
}
