export type ProjectType = 'WORK' | 'LIFE';
export type Importance = 'high' | 'mid' | 'low';
export type TaskStatus = 'todo' | 'done';
export type AppMode = 'WORK' | 'LIFE';

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  color: string;
  status: 'active' | 'archived';
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  dueDate: string | null;
  importance: Importance;
  status: TaskStatus;
  postponedCount: number;
  tokenValue: number;
  sortOrder: number;
  createdAt: string;
  completedAt: string | null;
}

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  status: TaskStatus;
}

export interface TokenLedger {
  id: string;
  relatedTaskId: string | null;
  direction: 'earn' | 'spend';
  amount: number;
  createdAt: string;
}

export interface AppData {
  mode: AppMode;
  tokens: number;
  projects: Project[];
  tasks: Task[];
  subtasks: Subtask[];
  tokenHistory: TokenLedger[];
}
