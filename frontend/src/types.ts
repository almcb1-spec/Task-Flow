export type TaskStatus = 'A fazer' | 'Em andamento' | 'Concluída';
export type TaskPriority = 'Baixa' | 'Média' | 'Alta';
export type MemberRole = 'Líder' | 'Integrante';

export interface Project {
  id: string;
  nome: string;
  descricao: string;
  liderId: string;
  lider: string;
  papelAtual: MemberRole;
  dataCriacao: string;
  dataAtualizacao: string;
  totalIntegrantes: number;
  totalTarefas: number;
  tarefasConcluidas: number;
  tarefasAtrasadas: number;
  progresso: number;
}

export interface Member {
  id: string;
  projetoId: string;
  nome: string;
  papel: MemberRole;
  dataEntrada: string;
  dataSaida: string | null;
  ativo: boolean;
}

export interface Task {
  id: string;
  projetoId: string;
  titulo: string;
  descricao: string;
  responsavelId: string;
  responsavel: string;
  prioridade: TaskPriority | null;
  status: TaskStatus;
  prazo: string;
  dataInicio: string | null;
  dataConclusao: string | null;
  dataCriacao: string;
  dataAtualizacao: string;
  atrasada: boolean;
}

export interface ProjectDashboard {
  totalTarefas: number;
  tarefasConcluidas: number;
  progresso: number;
  tarefasAtrasadas: Array<Pick<Task, 'id' | 'titulo' | 'prazo' | 'responsavel'>>;
  tarefasPorStatus: Record<TaskStatus, number>;
  tarefasPorResponsavel: Array<{ nome: string; quantidade: number }>;
}

