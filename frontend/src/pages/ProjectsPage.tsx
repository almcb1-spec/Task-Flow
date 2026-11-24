import { Icon, ProgressBar, SectionHeading, EmptyState, PageLoader } from '../components/ui';
import { useAppData } from '../context/useAppData';
import { formatDate } from '../lib/format';
import type { Project } from '../types';

function ProjectCard({ project }: { project: Project }) {
  return (
    <a className="project-list-card" href={`#projeto/${project.id}`}>
      <div className="project-list-main">
        <div className="project-list-symbol"><Icon name="folder" size={20} /></div>
        <div className="project-list-copy">
          <div className="project-title-line">
            <h3>{project.nome}</h3>
            <span className="project-role">{project.papelAtual}</span>
          </div>
          <p>{project.descricao}</p>
          <div className="project-list-meta">
            <span>{project.totalTarefas} {project.totalTarefas === 1 ? 'tarefa' : 'tarefas'}</span>
            <span>{project.totalIntegrantes} integrantes</span>
            <span>Atualizado em {formatDate(project.dataAtualizacao)}</span>
          </div>
        </div>
      </div>
      <div className="project-list-progress">
        <ProgressBar value={project.progresso} label="Concluído" />
      </div>
      <span className="project-open"><Icon name="chevron" size={19} /></span>
    </a>
  );
}

export function ProjectsPage() {
  const { projects, loading } = useAppData();

  return (
    <div className="page">
      <SectionHeading
        eyebrow="VISÃO GERAL"
        title="Projetos"
        description="Acompanhe os trabalhos dos quais você faz parte."
        action={<a className="button button--primary" href="#novo-projeto"><Icon name="plus" size={17} /> Fazer projeto</a>}
      />
      {loading && projects.length === 0 ? (
        <PageLoader label="Carregando projetos..." />
      ) : projects.length === 0 ? (
        <EmptyState
          title="Você ainda não participa de projetos"
          description="Crie um projeto e convide seu grupo para começar."
          action={<a className="button button--primary" href="#novo-projeto">Fazer projeto</a>}
        />
      ) : (
        <div className="project-list">
          {projects.map((project) => <ProjectCard project={project} key={project.id} />)}
        </div>
      )}
    </div>
  );
}
