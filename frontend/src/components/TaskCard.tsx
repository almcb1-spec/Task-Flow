import { useState } from 'react';
import { formatDate, getInitials } from '../lib/format';
import type { Task, TaskStatus } from '../types';
import { Icon, PriorityBadge, StatusBadge } from './ui';

const nextStatuses: Record<TaskStatus, TaskStatus[]> = {
  'A fazer': ['A fazer', 'Em andamento'],
  'Em andamento': ['A fazer', 'Em andamento', 'Concluída'],
  'Concluída': ['A fazer', 'Em andamento', 'Concluída'],
};

export function TaskCard({
  task,
  projectName,
  canChangeStatus = false,
  canManage = false,
  compact = false,
  onStatusChange,
  onEdit,
  onDelete,
}: {
  task: Task;
  projectName?: string;
  canChangeStatus?: boolean;
  canManage?: boolean;
  compact?: boolean;
  onStatusChange?: (task: Task, status: TaskStatus) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}) {
  const [changingStatus, setChangingStatus] = useState(false);

  async function changeStatus(status: TaskStatus) {
    if (status === task.status || !onStatusChange) {
      return;
    }

    setChangingStatus(true);
    try {
      await onStatusChange(task, status);
    } finally {
      setChangingStatus(false);
    }
  }

  return (
    <article className={`task-card ${compact ? 'task-card--compact' : ''}`}>
      <div className="task-card-main">
        <div className="task-card-title-row">
          <div className="task-card-heading">
            <h3>{task.titulo}</h3>
            {projectName && (
              <a className="task-project-link" href={`#projeto/${task.projetoId}`}>
                {projectName}
              </a>
            )}
          </div>
          {canManage && (
            <div className="task-actions">
              <button type="button" className="icon-button" onClick={() => onEdit?.(task)} aria-label={`Editar ${task.titulo}`} title="Editar tarefa">
                <Icon name="edit" size={17} />
              </button>
              <button type="button" className="icon-button icon-button--danger" onClick={() => onDelete?.(task)} aria-label={`Excluir ${task.titulo}`} title="Excluir tarefa">
                <Icon name="trash" size={17} />
              </button>
            </div>
          )}
        </div>
        {!compact && task.descricao && <p className="task-description">{task.descricao}</p>}
        <div className="task-badges">
          <StatusBadge status={task.status} />
          {task.status !== 'Concluída' && task.prioridade && (
            <PriorityBadge priority={task.prioridade} />
          )}
          {task.atrasada && <span className="badge badge--overdue">Atrasada</span>}
        </div>
      </div>

      <div className="task-card-meta">
        <div className="task-assignee">
          <span className="avatar avatar--small">{getInitials(task.responsavel)}</span>
          <span>{task.responsavel}</span>
        </div>
        <div className={`task-deadline ${task.atrasada ? 'task-deadline--late' : ''}`}>
          <Icon name="calendar" size={16} />
          <span>{formatDate(task.prazo)}</span>
        </div>
      </div>

      {canChangeStatus && onStatusChange && (
        <label className="status-control">
          <span>Status</span>
          <select
            value={task.status}
            disabled={changingStatus}
            onChange={(event) => void changeStatus(event.target.value as TaskStatus)}
            aria-label={`Alterar status de ${task.titulo}`}
          >
            {nextStatuses[task.status].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      )}
    </article>
  );
}
