import { Task, Project } from './types';

function daysUntil(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.floor((due.getTime() - now.getTime()) / 86400000);
}

function deadlineScore(task: Task): number {
  if (!task.dueDate) return 0;
  const d = daysUntil(task.dueDate);
  if (d <= 0) return 50 + Math.min(Math.abs(d) * 15, 60); // overdue
  if (d === 0) return 50;
  if (d === 1) return 40;
  if (d <= 7) return 25;
  return 10;
}

function importanceScore(task: Task): number {
  return task.importance === 'high' ? 30 : task.importance === 'mid' ? 15 : 5;
}

function postponeScore(task: Task): number {
  return Math.min(task.postponedCount * 10, 30);
}

export function priorityScore(task: Task): number {
  return deadlineScore(task) + importanceScore(task) + postponeScore(task);
}

export function getWorkRecommendations(tasks: Task[], projects: Project[], limit = 5): Task[] {
  const workProjectIds = new Set(projects.filter(p => p.type === 'WORK').map(p => p.id));
  return tasks
    .filter(t => t.status === 'todo' && workProjectIds.has(t.projectId))
    .sort((a, b) => {
      const diff = priorityScore(b) - priorityScore(a);
      if (diff !== 0) return diff;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      return 0;
    })
    .slice(0, limit);
}

export function getLifeRecommendations(tasks: Task[], projects: Project[], limit = 5): Task[] {
  const lifeProjectIds = new Set(projects.filter(p => p.type === 'LIFE').map(p => p.id));
  return tasks
    .filter(t => t.status === 'todo' && lifeProjectIds.has(t.projectId))
    .sort((a, b) => (a.completedAt ?? '').localeCompare(b.completedAt ?? ''))
    .slice(0, limit);
}

export function getTodayProgress(tasks: Task[], projects: Project[]): number {
  const today = new Date().toISOString().split('T')[0];
  const workProjectIds = new Set(projects.filter(p => p.type === 'WORK').map(p => p.id));
  const todayWork = tasks.filter(t => t.dueDate === today && workProjectIds.has(t.projectId));
  if (todayWork.length === 0) return 0;
  const done = todayWork.filter(t => t.status === 'done').length;
  return Math.round((done / todayWork.length) * 100);
}
