import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Alert, Icon, SectionHeading } from '../components/ui';
import { useAppData } from '../context/useAppData';
import { apiRequest, getErrorMessage } from '../lib/api';
import type { Project } from '../types';

const memberSuggestions = [
  'Eduardo Caio',
  'Giovanna',
  'Alana',
  'Milena',
  'Luísa',
  'Yasmim',
];

interface DraftTask {
  id: string;
  titulo: string;
  descricao: string;
  responsavel: string;
  prazo: string;
}

interface ProjectPayload {
  nome: string;
  descricao: string;
  integrantes: string[];
  tarefas: Array<Omit<DraftTask, 'id'>>;
}

function createDraftTask(): DraftTask {
  return {
    id: crypto.randomUUID(),
    titulo: '',
    descricao: '',
    responsavel: '',
    prazo: '',
  };
}

export function CreateProjectPage() {
  const { refresh } = useAppData();
  const [members, setMembers] = useState<string[]>([]);
  const [memberInput, setMemberInput] = useState('');
  const [tasks, setTasks] = useState<DraftTask[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [memberError, setMemberError] = useState<string | null>(null);

  function addMember() {
    const name = memberInput.trim();
    setMemberError(null);

    if (!name) {
      return;
    }

    if (name.toLocaleLowerCase() === 'ana lara') {
      setMemberError('Você será incluída como líder automaticamente.');
      return;
    }

    if (members.some((member) => member.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setMemberError('Essa pessoa já está na equipe.');
      return;
    }

    if (members.length >= 6) {
      setMemberError('A equipe pode ter até 6 integrantes além da liderança.');
      return;
    }

    setMembers((current) => [...current, name]);
    setMemberInput('');
  }

  function handleMemberKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addMember();
    }
  }

  function removeMember(name: string) {
    setMembers((current) => current.filter((member) => member !== name));
    setTasks((current) => current.map((task) => (
      task.responsavel === name ? { ...task, responsavel: '' } : task
    )));
  }

  function updateTask<K extends keyof Omit<DraftTask, 'id'>>(
    taskId: string,
    field: K,
    value: DraftTask[K],
  ) {
    setTasks((current) => current.map((task) => (
      task.id === taskId ? { ...task, [field]: value } : task
    )));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (members.length < 2) {
      setMemberError('Adicione pelo menos 2 integrantes além de você.');
      return;
    }

    const formData = new FormData(event.currentTarget);
    const payload: ProjectPayload = {
      nome: String(formData.get('nome') ?? ''),
      descricao: String(formData.get('descricao') ?? ''),
      integrantes: members,
      tarefas: tasks.map(({ id: _id, ...task }) => task),
    };

    setSaving(true);
    try {
      const project = await apiRequest<Project>('/projetos', {
        method: 'POST',
        body: payload,
      });
      await refresh();
      window.location.hash = `projeto/${project.id}`;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setSaving(false);
    }
  }

  const assignees = ['Ana Lara', ...members];

  return (
    <div className="page page--project-create">
      <a className="back-link" href="#projetos">
        <Icon name="arrow" size={15} /> Voltar para projetos
      </a>
      <SectionHeading
        eyebrow="NOVO ESPAÇO DE TRABALHO"
        title="Fazer projeto"
        description="Organize a equipe e distribua as primeiras tarefas em um só lugar."
      />
      {error && <Alert onDismiss={() => setError(null)}>{error}</Alert>}

      <form className="create-project-form" onSubmit={(event) => void submit(event)}>
        <section className="panel create-project-section">
          <div className="create-project-section-heading">
            <span className="eyebrow">01 · INFORMAÇÕES</span>
            <h3>Sobre o projeto</h3>
          </div>
          <div className="create-project-fields">
            <label className="field">
              <span>Nome do projeto</span>
              <input name="nome" required minLength={2} maxLength={120} placeholder="Ex.: Feira de Ciências" />
            </label>
            <label className="field">
              <span>Descrição</span>
              <textarea name="descricao" required maxLength={1000} rows={3} placeholder="Conte em poucas palavras sobre o projeto." />
            </label>
          </div>
        </section>

        <section className="panel create-project-section">
          <div className="create-project-section-heading">
            <span className="eyebrow">02 · COLABORAÇÃO</span>
            <h3>Monte sua equipe</h3>
            <p>Adicione de 2 a 6 integrantes. Você será a líder do projeto.</p>
          </div>
          <fieldset className="create-member-picker">
            <legend>Adicionar por nome ou usuário</legend>
            <div className="create-member-input">
              <label className="field">
                <span>Nome ou @usuário</span>
                <input
                  list="member-suggestions"
                  value={memberInput}
                  onChange={(event) => setMemberInput(event.target.value)}
                  onKeyDown={handleMemberKeyDown}
                  placeholder="Ex.: Giovanna ou @maria.silva"
                  aria-describedby="member-entry-hint"
                />
                <datalist id="member-suggestions">
                  {memberSuggestions.map((name) => <option value={name} key={name} />)}
                </datalist>
              </label>
              <button type="button" className="button button--quiet" onClick={addMember} disabled={members.length >= 6}>
                <Icon name="plus" size={17} /> Adicionar
              </button>
            </div>
            <p className="field-hint" id="member-entry-hint">
              No protótipo, o @ fica salvo como identificador da equipe; ainda não há autenticação nem envio de convites.
            </p>
            {memberError && <p className="inline-error" role="alert">{memberError}</p>}
            <div className="create-member-list" aria-live="polite">
              <span className="create-member-count">{members.length} de 6 integrantes</span>
              {members.length === 0 ? (
                <p className="create-member-empty">As pessoas adicionadas aparecerão aqui.</p>
              ) : (
                <ul className="member-chip-list">
                  {members.map((name) => (
                    <li className="member-chip" key={name}>
                      <span>{name}</span>
                      <button type="button" onClick={() => removeMember(name)} aria-label={`Remover ${name}`}>
                        <Icon name="close" size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </fieldset>
          {members.length < 2 && (
            <p className="field-hint">Adicione pelo menos mais {2 - members.length} integrante{members.length === 1 ? '' : 's'} para criar o projeto.</p>
          )}
        </section>

        <section className="panel create-project-section">
          <div className="create-project-section-heading create-project-section-heading--row">
            <div>
              <span className="eyebrow">03 · PLANEJAMENTO</span>
              <h3>Distribua as tarefas</h3>
              <p>Opcional. Cada tarefa fica vinculada a este projeto e a uma pessoa da equipe; a prioridade é calculada pelo prazo.</p>
            </div>
            <button type="button" className="button button--quiet" onClick={() => setTasks((current) => [...current, createDraftTask()])}>
              <Icon name="plus" size={17} /> Adicionar tarefa
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="create-task-empty">
              <Icon name="check" size={19} />
              <span>Você também pode criar tarefas depois, na página do projeto.</span>
            </div>
          ) : (
            <div className="create-task-list">
              {tasks.map((task, index) => (
                <fieldset className="create-task-card" key={task.id}>
                  <legend>
                    <span>Tarefa {index + 1}</span>
                    <button
                      type="button"
                      className="icon-button icon-button--danger"
                      onClick={() => setTasks((current) => current.filter(({ id }) => id !== task.id))}
                      aria-label={`Remover tarefa ${index + 1}`}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </legend>
                  <label className="field">
                    <span>Título</span>
                    <input
                      required
                      maxLength={160}
                      value={task.titulo}
                      onChange={(event) => updateTask(task.id, 'titulo', event.target.value)}
                      placeholder="O que precisa ser feito?"
                    />
                  </label>
                  <label className="field">
                    <span>Descrição <small>(opcional)</small></span>
                    <textarea
                      maxLength={2000}
                      rows={2}
                      value={task.descricao}
                      onChange={(event) => updateTask(task.id, 'descricao', event.target.value)}
                      placeholder="Dê contexto para a tarefa."
                    />
                  </label>
                  <div className="form-row">
                    <label className="field">
                      <span>Responsável</span>
                      <select
                        required
                        value={task.responsavel}
                        onChange={(event) => updateTask(task.id, 'responsavel', event.target.value)}
                      >
                        <option value="" disabled>Escolha uma pessoa</option>
                        {assignees.map((name) => <option value={name} key={name}>{name}</option>)}
                      </select>
                    </label>
                    <label className="field">
                      <span>Prazo</span>
                      <input
                        type="date"
                        required
                        value={task.prazo}
                        onChange={(event) => updateTask(task.id, 'prazo', event.target.value)}
                      />
                    </label>
                  </div>
                </fieldset>
              ))}
            </div>
          )}
        </section>

        <div className="create-project-actions">
          <a className="button button--quiet" href="#projetos">Cancelar</a>
          <button type="submit" className="button button--primary" disabled={saving || members.length < 2}>
            {saving ? 'Criando projeto...' : 'Criar projeto'}
          </button>
        </div>
      </form>
    </div>
  );
}
