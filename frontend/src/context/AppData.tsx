import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiRequest, getErrorMessage } from '../lib/api';
import type { Project, Task } from '../types';
import { AppDataContext } from './AppDataContext';

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [nextProjects, nextTasks] = await Promise.all([
        apiRequest<Project[]>('/projetos'),
        apiRequest<Task[]>('/tarefas'),
      ]);

      setProjects(nextProjects);
      setTasks(nextTasks);
      setError(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);
  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({
    projects,
    tasks,
    loading,
    error,
    refresh,
    clearError,
  }), [projects, tasks, loading, error, refresh, clearError]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
