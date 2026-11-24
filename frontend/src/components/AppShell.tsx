import { useState, type ReactNode } from 'react';
import logoUrl from '../../../taskflow-logo.png';
import { useAppData } from '../context/useAppData';
import { Icon, Alert } from './ui';

const navigation = [
  { route: 'home', label: 'Início', icon: 'home' as const },
  { route: 'dashboard', label: 'Dashboard', icon: 'grid' as const },
  { route: 'projetos', label: 'Projetos', icon: 'folder' as const },
  { route: 'equipe', label: 'Equipe', icon: 'users' as const },
  { route: 'tarefas', label: 'Tarefas', icon: 'check' as const },
  { route: 'relatorios', label: 'Relatórios', icon: 'chart' as const },
];

export function AppShell({
  activeRoute,
  children,
}: {
  activeRoute: string;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { error, refresh, clearError } = useAppData();
  const activeSection = activeRoute === 'projeto' || activeRoute === 'novo-projeto'
    ? 'projetos'
    : activeRoute;

  return (
    <div className="app-shell">
      <header className="topbar">
        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <a className="brand" href="#home" aria-label="TaskFlow — início">
          <img src={logoUrl} alt="TaskFlow" />
        </a>
        <div className="profile">
          <span className="avatar">AL</span>
          <span className="profile-name">Ana Lara</span>
        </div>
      </header>

      <div className="workspace">
        <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
          <span className="sidebar-label">ESPAÇO DE TRABALHO</span>
          <nav aria-label="Navegação principal">
            {navigation.map((item) => (
              <a
                key={item.route}
                href={`#${item.route}`}
                className={`nav-link ${activeSection === item.route ? 'nav-link--active' : ''}`}
                aria-current={activeSection === item.route ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {activeSection === item.route && <span className="nav-active-mark" />}
              </a>
            ))}
          </nav>
          <div className="sidebar-footer">TASKFLOW <span>•</span> ORGANIZE · PLANEJE · CONCLUA</div>
        </aside>

        <main className="main-content">
          {error && (
            <Alert onDismiss={clearError}>
              {error}
              <button type="button" className="inline-retry" onClick={() => void refresh()}>
                Tentar novamente
              </button>
            </Alert>
          )}
          {children}
        </main>
      </div>
      {menuOpen && <button type="button" className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Fechar menu" />}
    </div>
  );
}
