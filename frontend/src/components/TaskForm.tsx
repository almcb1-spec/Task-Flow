import { useState, type FormEvent } from 'react';
import { toDateInputValue } from '../lib/format';
import type { Member, Task } from '../types';

export interface TaskFormValues {
  titulo: string;
  descricao: string;
  responsavelId: string;
  prazo: string;
}

export function TaskForm({
  task,
  members,
  onClose,
  onSave,
}: {
  task: Task | null;
  members: Member[];
  onClose: () => void;
  onSave: (values: TaskFormValues) => Promise<boolean>;
}) {
  const [saving, setSaving] = useState(false);
  const availableMembers = members.filter((member) => member.ativo);
  const initialAssignee = task?.responsavelId
    ?? availableMembers.find((member) => member.papel !== 'Líder')?.id
    ?? availableMembers[0]?.id
    ?? '';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    const success = await onSave({
      titulo: String(formData.get('titulo') ?? ''),
      descricao: String(formData.get('descricao') ?? ''),
      responsavelId: String(formData.get('responsavelId') ?? ''),
      prazo: String(formData.get('prazo') ?? ''),
    });
    setSaving(false);
    if (success) {
      onClose();
    }
  }

  return (
    <form className="form-stack" onSubmit={(event) => void submit(event)}>
      <label className="field">
        <span>Título</span>
        <input name="titulo" required minLength={1} maxLength={160} defaultValue={task?.titulo ?? ''} placeholder="O que precisa ser feito?" />
      </label>
      <label className="field">
        <span>Descrição</span>
        <textarea name="descricao" maxLength={2000} rows={3} defaultValue={task?.descricao ?? ''} placeholder="Dê contexto para a tarefa (opcional)." />
      </label>
      <label className="field">
        <span>Responsável</span>
        <select name="responsavelId" required defaultValue={initialAssignee}>
          {availableMembers.map((member) => <option value={member.id} key={member.id}>{member.nome}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Prazo</span>
        <input name="prazo" type="date" required defaultValue={toDateInputValue(task?.prazo)} />
      </label>
      <p className="field-hint">A prioridade é calculada automaticamente de acordo com o prazo.</p>
      <div className="form-actions">
        <button type="button" className="button button--quiet" onClick={onClose}>Cancelar</button>
        <button type="submit" className="button button--primary" disabled={saving || availableMembers.length === 0}>
          {saving ? 'Salvando...' : task ? 'Salvar alterações' : 'Criar tarefa'}
        </button>
      </div>
    </form>
  );
}
