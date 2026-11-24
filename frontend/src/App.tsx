import { useEffect, useState } from 'react';
import { AppDataProvider } from './context/AppData';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { ProjectPage } from './pages/ProjectPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ReportsPage } from './pages/ReportsPage';
import { TasksPage } from './pages/TasksPage';
import { TeamPage } from './pages/TeamPage';
import { EmptyState, SectionHeading } from './components/ui';

interface Route {
  page: string;
  projectId?: string;
}

function readRoute(): Route {
  const route = window.location.hash.replace(/^#\/?/, '');
  const [page, projectId] = route.split('/');

  if (!page) {
    return { page: 'home' };
  }

  if (page === 'projeto' && projectId) {
    return { page, projectId };
  }

  return {
    page: ['home', 'dashboard', 'projetos', 'novo-projeto', 'equipe', 'tarefas', 'relatorios'].includes(page)
      ? page
      : 'not-found',
  };
}

function RouteContent({ route }: { route: Route }) {
  switch (route.page) {
    case 'novo-projeto':
      return <CreateProjectPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'projetos':
      return <ProjectsPage />;
    case 'projeto':
      return <ProjectPage key={route.projectId} projectId={route.projectId ?? ''} />;
    case 'equipe':
      return <TeamPage />;
    case 'tarefas':
      return <TasksPage />;
    case 'relatorios':
      return <ReportsPage />;
    case 'not-found':
      return (
        <div className="page">
          <SectionHeading eyebrow="Página não encontrada" title="Esse caminho não existe." />
          <EmptyState title="Vamos voltar ao início?" action={<a className="button button--primary" href="#home">Ir para o início</a>} />
        </div>
      );
    default:
      return <HomePage />;
  }
}

function RoutedApp() {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const handleHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', handleHashChange);

    if (!window.location.hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#home`);
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <AppShell activeRoute={route.page}>
      <RouteContent route={route} />
    </AppShell>
  );
}

export default function App() {
  return (
    <AppDataProvider>
      <RoutedApp />
    </AppDataProvider>
  );
}
