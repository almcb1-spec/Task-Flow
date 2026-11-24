import { useEffect, useState } from 'react';
import { Icon, EmptyState, PageLoader, SectionHeading } from '../components/ui';
import { useAppData } from '../context/useAppData';
import { apiRequest, getErrorMessage } from '../lib/api';
import { formatDate, getInitials } from '../lib/format';
import type { Member } from '../types';

export function TeamPage() {
  const { projects, loading: projectsLoading } = useAppData();
  const [membersByProject, setMembersByProject] = useState<Record<string, Member[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    if (projectsLoading) {
      return () => controller.abort();
    }

    if (projects.length === 0) {
      return () => controller.abort();
    }

    Promise.all(projects.map(async (project) => [
      project.id,
      await apiRequest<Member[]>(`/projetos/${project.id}/integrantes`, { signal: controller.signal }),
    ] as const))
      .then((entries) => {
        if (active) {
          setMembersByProject(Object.fromEntries(entries));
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
  }, [projects, projectsLoading]);

  if (projectsLoading && projects.length === 0) {
    return <PageLoader label="Carregando as equipes..." />;
  }

  return (
    <div className="page">
      <SectionHeading
        eyebrow="PESSOAS E PAPÉIS"
        title="Equipe"
        description="Conheça quem faz parte de cada projeto e como o grupo está organizado."
      />
      {error && <div className="inline-error" role="alert">{error}</div>}
      {projects.length === 0 ? (
        <EmptyState title="Nenhuma equipe encontrada" description="As equipes dos projetos que você acompanha aparecerão aqui." />
      ) : (
        <div className="team-project-list">
          {projects.map((project) => (
            <section className="panel team-project" key={project.id}>
              <header className="team-project-header">
                <div className="project-list-symbol"><Icon name="users" size={19} /></div>
                <div>
                  <span className="eyebrow">{project.totalIntegrantes} integrantes</span>
                  <h2><a href={`#projeto/${project.id}`}>{project.nome}</a></h2>
                </div>
                <span className="project-role">{project.papelAtual}</span>
              </header>
              <div className="team-grid">
                {(membersByProject[project.id] ?? []).map((member) => (
                  <article className="member-card" key={member.id}>
                    <span className={`avatar member-avatar ${member.papel === 'Líder' ? 'member-avatar--leader' : ''}`}>
                      {getInitials(member.nome)}
                    </span>
                    <div className="member-card-copy">
                      <strong>{member.nome}</strong>
                      <span>{member.papel}</span>
                    </div>
                    {member.papel === 'Líder' && <span className="leader-mark" title="Líder do projeto"><Icon name="sparkle" size={15} /></span>}
                    <small>Desde {formatDate(member.dataEntrada)}</small>
                  </article>
                ))}
                {!loading && (membersByProject[project.id] ?? []).length === 0 && (
                  <EmptyState title="Nenhum integrante cadastrado neste projeto." />
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
