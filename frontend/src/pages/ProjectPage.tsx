import { useCallback, useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { TaskCard } from '../components/TaskCard';
import { TaskForm, type TaskFormValues } from '../components/TaskForm';
import {
  Alert,
  EmptyState,
  Icon,
  MetricCard,
  Modal,
  PageLoader,
  ProgressBar,
  SectionHeading,
} from '../components/ui';
import { useAppData } from '../context/useAppData';
import { apiRequest, getErrorMessage } from '../lib/api';
import { formatDate, getInitials } from '../lib/format';
import type { Member, Project, Task, TaskStatus } from '../types';

interface MemberFormValues {
  nome: string;
  tarefa: {
    titulo: string;
    descricao: string;
    prazo: string;
  };
}

function MemberForm({
  members,
  onClose,
  onSave,
}: {
  members: Member[];
  onClose: () => void;
  onSave: (values: MemberFormValues) => Promise<boolean>;
}) {
  const [saving, setSaving] = useState(false);
  const activeMembers = members.filter((member) => member.ativo);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    const success = await onSave({
      nome: String(formData.get('nome') ?? '').trim(),
      tarefa: {
        titulo: String(formData.get('tituloTarefa') ?? '').trim(),
        descricao: String(formData.get('descricaoTarefa') ?? '').trim(),
        prazo: String(formData.get('prazoTarefa') ?? ''),
      },
    });
    setSaving(false);
    if (success) {
      onClose();
    }
  }

  return (
    <form className="form-stack" onSubmit={(event) => void submit(event)}>
      {activeMembers.length >= 7 ? (
        <EmptyState title="A equipe já atingiu o limite de integrantes." />
      ) : (
        <>
          <label className="field">
            <span>Nome ou @usuário</span>
            <input name="nome" required minLength={2} maxLength={80} placeholder="Ex.: Giovanna ou @maria.silva" />
          </label>
          <p className="field-hint">Adicione até 6 integrantes além da liderança, inclusive pessoas que ainda não estejam em outra equipe.</p>
          <label className="field">
            <span>Título da nova tarefa</span>
            <input name="tituloTarefa" required minLength={1} maxLength={160} placeholder="O que essa pessoa vai fazer?" />
          </label>
          <label className="field">
            <span>Descrição da tarefa <small>(opcional)</small></span>
            <textarea name="descricaoTarefa" maxLength={2000} rows={2} placeholder="Dê contexto para a tarefa." />
          </label>
          <label className="field">
            <span>Prazo</span>
            <input name="prazoTarefa" type="date" required />
          </label>
          <p className="field-hint">A tarefa será atribuída automaticamente ao novo integrante; a prioridade será calculada pelo prazo.</p>
        </>
      )}
      <div className="form-actions">
        <button type="button" className="button button--quiet" onClick={onClose}>Fechar</button>
        {activeMembers.length < 7 && (
          <button type="submit" className="button button--primary" disabled={saving}>
            {saving ? 'Adicionando...' : 'Adicionar integrante'}
          </button>
        )}
      </div>
    </form>
  );
}

function ProjectForm({
  project,
  onClose,
  onSave,
}: {
  project: Project;
  onClose: () => void;
  onSave: (values: { nome: string; descricao: string }) => Promise<boolean>;
}) {
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    const success = await onSave({
      nome: String(formData.get('nome') ?? ''),
      descricao: String(formData.get('descricao') ?? ''),
    });
    setSaving(false);
    if (success) {
      onClose();
    }
  }

  return (
    <form className="form-stack" onSubmit={(event) => void submit(event)}>
      <label className="field">
        <span>Nome do projeto</span>
        <input name="nome" required minLength={2} maxLength={120} defaultValue={project.nome} />
      </label>
      <label className="field">
        <span>Descrição</span>
        <textarea name="descricao" required maxLength={1000} rows={3} defaultValue={project.descricao} />
      </label>
      <div className="form-actions">
        <button type="button" className="button button--quiet" onClick={onClose}>Cancelar</button>
        <button type="submit" className="button button--primary" disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar projeto'}
        </button>
      </div>
    </form>
  );
}

function MemberCard({
  member,
  canRemove,
  onRemove,
}: {
  member: Member;
  canRemove: boolean;
  onRemove: (member: Member) => void;
}) {
  return (
    <article className="member-card">
      <span className={`avatar member-avatar ${member.papel === 'Líder' ? 'member-avatar--leader' : ''}`}>
        {getInitials(member.nome)}
      </span>
      <div className="member-card-copy">
        <strong>{member.nome}</strong>
        <span>{member.papel}</span>
      </div>
      {member.papel === 'Líder' && <span className="leader-mark" title="Líder do projeto"><Icon name="sparkle" size={15} /></span>}
      {canRemove && member.papel !== 'Líder' && (
        <button type="button" className="icon-button icon-button--danger member-remove" onClick={() => onRemove(member)} aria-label={`Remover ${member.nome}`} title="Remover integrante">
          <Icon name="trash" size={17} />
        </button>
      )}
    </article>
  );
}

export function ProjectPage({ projectId }: { projectId: string }) {
  const { refresh } = useAppData();
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);

  const loadDetails = useCallback(async (signal?: AbortSignal) => {
    const [nextProject, nextMembers, nextTasks] = await Promise.all([
      apiRequest<Project>(`/projetos/${projectId}`, { signal }),
      apiRequest<Member[]>(`/projetos/${projectId}/integrantes`, { signal }),
      apiRequest<Task[]>(`/projetos/${projectId}/tarefas`, { signal }),
    ]);

    setProject(nextProject);
    setMembers(nextMembers);
    setTasks(nextTasks);
    setLoadError(null);
  }, [projectId]);

  useEffect(() => {
    const controller = new AbortController();
    loadDetails(controller.signal)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [loadDetails]);

  const isLeader = project?.papelAtual === 'Líder';
  const metrics = useMemo(() => ({
    overdue: tasks.filter((task) => task.atrasada).length,
    completed: tasks.filter((task) => task.status === 'Concluída').length,
  }), [tasks]);

  async function mutate(action: () => Promise<unknown>, successMessage: string): Promise<boolean> {
    setMutationError(null);
    setNotice(null);
    setSaving(true);
    try {
      await action();
      await loadDetails();
      await refresh();
      setNotice(successMessage);
      return true;
    } catch (requestError) {
      setMutationError(getErrorMessage(requestError));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveTask(values: TaskFormValues): Promise<boolean> {
    const endpoint = editingTask
      ? `/projetos/${projectId}/tarefas/${editingTask.id}`
      : `/projetos/${projectId}/tarefas`;
    const success = await mutate(
      () => apiRequest(endpoint, { method: editingTask ? 'PUT' : 'POST', body: values }),
      editingTask ? 'Tarefa atualizada.' : 'Tarefa criada.',
    );

    if (success) {
      setShowTaskForm(false);
      setEditingTask(null);
    }

    return success;
  }

  async function addMember(values: MemberFormValues): Promise<boolean> {
    const success = await mutate(
      () => apiRequest(`/projetos/${projectId}/integrantes`, { method: 'POST', body: values }),
      'Integrante e tarefa adicionados à equipe.',
    );
    if (success) setShowMemberForm(false);
    return success;
  }

  async function saveProject(values: { nome: string; descricao: string }): Promise<boolean> {
    return mutate(
      () => apiRequest(`/projetos/${projectId}`, { method: 'PUT', body: values }),
      'Projeto atualizado.',
    );
  }

  async function changeStatus(task: Task, status: TaskStatus) {
    await mutate(
      () => apiRequest(`/projetos/${projectId}/tarefas/${task.id}/status`, { method: 'PATCH', body: { status } }),
      'Status atualizado.',
    );
  }

  async function deleteTask(task: Task) {
    if (!window.confirm(`Excluir a tarefa “${task.titulo}”? Esta ação não pode ser desfeita.`)) {
      return;
    }

    await mutate(
      () => apiRequest(`/projetos/${projectId}/tarefas/${task.id}`, {
        method: 'DELETE',
        body: { confirmacao: true },
      }),
      'Tarefa excluída.',
    );
  }

  async function removeMember(member: Member) {
    if (!window.confirm(`Remover ${member.nome} da equipe? Reatribua as tarefas antes de continuar.`)) {
      return;
    }

    await mutate(
      () => apiRequest(`/projetos/${projectId}/integrantes/${member.id}`, {
        method: 'DELETE',
        body: { confirmacao: true },
      }),
      'Integrante removido.',
    );
  }

  async function deleteProject() {
    if (!project || !window.confirm(`Excluir “${project.nome}” e todos os seus dados? Esta ação não pode ser desfeita.`)) {
      return;
    }

    const success = await mutate(
      () => apiRequest(`/projetos/${projectId}`, {
        method: 'DELETE',
        body: { confirmacao: true },
      }),
      'Projeto excluído.',
    );

    if (success) {
      window.location.hash = 'projetos';
    }
  }

  if (loading && !project) {
    return <PageLoader label="Abrindo projeto..." />;
  }

  if (!project) {
    return (
      <div className="page">
        <SectionHeading eyebrow="DETALHE DO PROJETO" title="Não foi possível abrir o projeto." />
        <Alert>{loadError ?? 'Projeto não encontrado.'}</Alert>
        <a className="button button--quiet" href="#projetos">Voltar para projetos</a>
      </div>
    );
  }

  return (
    <div className="page">
      <a className="back-link" href="#projetos"><Icon name="arrow" size={15} /> Voltar para projetos</a>
      <section className="project-hero panel">
        <div className="project-hero-copy">
          <span className="eyebrow">{project.papelAtual === 'Líder' ? 'VOCÊ LIDERA ESTE PROJETO' : 'VOCÊ FAZ PARTE DESTE PROJETO'}</span>
          <h1>{project.nome}</h1>
          <p>{project.descricao}</p>
          <div className="project-dates">
            <span><Icon name="calendar" size={15} /> Criado em {formatDate(project.dataCriacao)}</span>
            <span><Icon name="refresh" size={15} /> Atualizado em {formatDate(project.dataAtualizacao)}</span>
          </div>
        </div>
        <div className="project-hero-progress">
          <div className="progress-ring" style={{ '--progress': `${project.progresso}%` } as CSSProperties}>
            <div><strong>{project.progresso}%</strong><span>concluído</span></div>
          </div>
          <ProgressBar value={project.progresso} label="Progresso do projeto" />
        </div>
        {isLeader && (
          <div className="project-admin-actions">
            <button type="button" className="icon-button" onClick={() => setShowProjectForm(true)} title="Editar projeto" aria-label="Editar projeto"><Icon name="edit" /></button>
            <button type="button" className="icon-button icon-button--danger" onClick={() => void deleteProject()} disabled={saving} title="Excluir projeto" aria-label="Excluir projeto"><Icon name="trash" /></button>
          </div>
        )}
      </section>

      {mutationError && <Alert onDismiss={() => setMutationError(null)}>{mutationError}</Alert>}
      {loadError && <Alert tone="info">{loadError} Os últimos dados carregados foram mantidos.</Alert>}
      {notice && <Alert tone="success" onDismiss={() => setNotice(null)}>{notice}</Alert>}

      <section className="metrics-grid project-metrics" aria-label="Indicadores do projeto">
        <MetricCard label="Tarefas" value={tasks.length} caption="neste projeto" icon="folder" tone="blue" />
        <MetricCard label="Concluídas" value={metrics.completed} caption="finalizadas" icon="check" tone="sage" />
        <MetricCard label="Atrasadas" value={metrics.overdue} caption="prazo vencido" icon="clock" tone="gold" />
        <MetricCard label="Integrantes" value={members.length} caption="na equipe" icon="users" tone="ink" />
      </section>

      <section className="panel project-detail-panel">
        <SectionHeading
          eyebrow="EXECUÇÃO"
          title="Tarefas do projeto"
          description="Status, responsáveis e prazos em um só lugar."
          action={isLeader ? (
            <button type="button" className="button button--primary" onClick={() => {
              setEditingTask(null);
              setShowTaskForm(true);
            }}>
              <Icon name="plus" size={17} /> Nova tarefa
            </button>
          ) : undefined}
        />
        {tasks.length === 0 ? (
          <EmptyState title="Nenhuma tarefa cadastrada neste projeto" description={isLeader ? 'Crie a primeira tarefa para começar a organizar o trabalho.' : 'As tarefas aparecerão aqui quando forem cadastradas.'} />
        ) : (
          <div className="task-stack">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                canManage={Boolean(isLeader)}
                canChangeStatus={Boolean(isLeader || task.responsavel === 'Ana Lara')}
                onStatusChange={changeStatus}
                onEdit={(selectedTask) => {
                  setEditingTask(selectedTask);
                  setShowTaskForm(true);
                }}
                onDelete={(selectedTask) => void deleteTask(selectedTask)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="panel project-detail-panel">
        <SectionHeading
          eyebrow="PESSOAS"
          title="Equipe"
          description={`${members.length} integrantes neste projeto`}
          action={isLeader ? (
            <button type="button" className="button button--quiet" onClick={() => setShowMemberForm(true)}>
              <Icon name="plus" size={17} /> Adicionar integrante
            </button>
          ) : undefined}
        />
        {members.length === 0 ? (
          <EmptyState title="Nenhum integrante cadastrado neste projeto" />
        ) : (
          <div className="team-grid">
            {members.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                canRemove={Boolean(isLeader)}
                onRemove={(selectedMember) => void removeMember(selectedMember)}
              />
            ))}
          </div>
        )}
      </section>

      {showTaskForm && (
        <Modal
          title={editingTask ? 'Editar tarefa' : 'Nova tarefa'}
          description="A tarefa ficará vinculada somente a este projeto; a prioridade será calculada pelo prazo."
          onClose={() => {
            setShowTaskForm(false);
            setEditingTask(null);
          }}
        >
          {mutationError && <Alert onDismiss={() => setMutationError(null)}>{mutationError}</Alert>}
          <TaskForm
            task={editingTask}
            members={members}
            onClose={() => {
              setShowTaskForm(false);
              setEditingTask(null);
            }}
            onSave={saveTask}
          />
        </Modal>
      )}
      {showMemberForm && (
        <Modal
          title="Adicionar integrante"
          description="Informe o nome ou @usuário e a tarefa inicial que será atribuída a essa pessoa."
          onClose={() => setShowMemberForm(false)}
        >
          {mutationError && <Alert onDismiss={() => setMutationError(null)}>{mutationError}</Alert>}
          <MemberForm members={members} onClose={() => setShowMemberForm(false)} onSave={addMember} />
        </Modal>
      )}
      {showProjectForm && (
        <Modal
          title="Editar projeto"
          description="Atualize as informações gerais do trabalho."
          onClose={() => setShowProjectForm(false)}
        >
          {mutationError && <Alert onDismiss={() => setMutationError(null)}>{mutationError}</Alert>}
          <ProjectForm project={project} onClose={() => setShowProjectForm(false)} onSave={saveProject} />
        </Modal>
      )}
    </div>
  );
}
