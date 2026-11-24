import { createContext } from 'react';
import type { Project, Task } from '../types';

export interface AppDataValue {
  projects: Project[];
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  clearError: () => void;
}

export const AppDataContext = createContext<AppDataValue | null>(null);
