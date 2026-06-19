'use client';

import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppData, AppMode, Project, Task, Subtask, TokenLedger } from '@/lib/types';
import { loadData, saveData, genId } from '@/lib/storage';

type Action =
  | { type: 'SET_MODE'; mode: AppMode }
  | { type: 'ADD_PROJECT'; project: Omit<Project, 'id' | 'createdAt'> }
  | { type: 'ADD_TASK'; task: Omit<Task, 'id' | 'createdAt' | 'completedAt' | 'postponedCount' | 'sortOrder' | 'tokenValue'> }
  | { type: 'COMPLETE_TASK'; taskId: string }
  | { type: 'UNDO_TASK'; taskId: string }
  | { type: 'POSTPONE_TASK'; taskId: string; dueDate: string }
  | { type: 'TOGGLE_SUBTASK'; subtaskId: string }
  | { type: 'ADD_SUBTASK'; subtask: Omit<Subtask, 'id'> }
  | { type: 'SET_DATA'; data: AppData };

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, mode: action.mode };

    case 'ADD_PROJECT': {
      const project: Project = { ...action.project, id: genId(), createdAt: new Date().toISOString() };
      return { ...state, projects: [...state.projects, project] };
    }

    case 'ADD_TASK': {
      const proj = state.projects.find(p => p.id === action.task.projectId);
      const isLife = proj?.type === 'LIFE';
      const tokenValue = isLife ? 3 : action.task.importance === 'high' ? 10 : action.task.importance === 'mid' ? 5 : 2;
      const task: Task = {
        ...action.task,
        id: genId(),
        createdAt: new Date().toISOString(),
        completedAt: null,
        postponedCount: 0,
        sortOrder: state.tasks.length,
        tokenValue,
      };
      return { ...state, tasks: [...state.tasks, task] };
    }

    case 'COMPLETE_TASK': {
      const task = state.tasks.find(t => t.id === action.taskId);
      if (!task) return state;
      const project = state.projects.find(p => p.id === task.projectId);
      if (!project) return state;

      const direction = project.type === 'WORK' ? 'earn' : 'spend';
      const newTokens = direction === 'earn'
        ? state.tokens + task.tokenValue
        : state.tokens - task.tokenValue;
      if (newTokens < 0) return state;

      const ledger: TokenLedger = {
        id: genId(),
        relatedTaskId: task.id,
        direction,
        amount: task.tokenValue,
        createdAt: new Date().toISOString(),
      };

      return {
        ...state,
        tokens: newTokens,
        tasks: state.tasks.map(t =>
          t.id === action.taskId ? { ...t, status: 'done', completedAt: new Date().toISOString() } : t
        ),
        tokenHistory: [...state.tokenHistory, ledger],
      };
    }

    case 'UNDO_TASK': {
      const task = state.tasks.find(t => t.id === action.taskId);
      if (!task || task.status !== 'done') return state;
      const project = state.projects.find(p => p.id === task.projectId);
      if (!project) return state;

      const direction = project.type === 'WORK' ? 'earn' : 'spend';
      const newTokens = direction === 'earn'
        ? state.tokens - task.tokenValue
        : state.tokens + task.tokenValue;

      return {
        ...state,
        tokens: Math.max(0, newTokens),
        tasks: state.tasks.map(t =>
          t.id === action.taskId ? { ...t, status: 'todo', completedAt: null } : t
        ),
        tokenHistory: state.tokenHistory.filter(l => l.relatedTaskId !== action.taskId),
      };
    }

    case 'POSTPONE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId
            ? { ...t, dueDate: action.dueDate, postponedCount: t.postponedCount + 1 }
            : t
        ),
      };

    case 'TOGGLE_SUBTASK':
      return {
        ...state,
        subtasks: state.subtasks.map(s =>
          s.id === action.subtaskId ? { ...s, status: s.status === 'done' ? 'todo' : 'done' } : s
        ),
      };

    case 'ADD_SUBTASK': {
      const subtask: Subtask = { ...action.subtask, id: genId() };
      return { ...state, subtasks: [...state.subtasks, subtask] };
    }

    case 'SET_DATA':
      return action.data;

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppData;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null as unknown as AppData);

  useEffect(() => {
    dispatch({ type: 'SET_DATA', data: loadData() });
  }, []);

  useEffect(() => {
    if (state) saveData(state);
  }, [state]);

  if (!state) return null;

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
