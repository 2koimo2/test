import { AppData, Project, Task, Subtask, TokenLedger } from './types';

const KEY = 'dual-planner-v1';

const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const inThreeDays = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];

const SEED: AppData = {
  mode: 'WORK',
  tokens: 12,
  projects: [
    { id: 'p1', name: '팀 프로젝트 발표', type: 'WORK', color: '#6366f1', status: 'active', createdAt: yesterday },
    { id: 'p2', name: '사이드 프로젝트', type: 'WORK', color: '#f59e0b', status: 'active', createdAt: yesterday },
    { id: 'p3', name: '독서 & 공부', type: 'LIFE', color: '#10b981', status: 'active', createdAt: yesterday },
    { id: 'p4', name: '운동 루틴', type: 'LIFE', color: '#ec4899', status: 'active', createdAt: yesterday },
  ],
  tasks: [
    { id: 't1', projectId: 'p1', title: '발표 자료 완성하기', dueDate: today, importance: 'high', status: 'todo', postponedCount: 1, tokenValue: 10, sortOrder: 1, createdAt: yesterday, completedAt: null },
    { id: 't2', projectId: 'p1', title: '리허설 진행', dueDate: tomorrow, importance: 'high', status: 'todo', postponedCount: 0, tokenValue: 10, sortOrder: 2, createdAt: yesterday, completedAt: null },
    { id: 't3', projectId: 'p2', title: 'API 연동 테스트', dueDate: today, importance: 'mid', status: 'todo', postponedCount: 0, tokenValue: 5, sortOrder: 1, createdAt: yesterday, completedAt: null },
    { id: 't4', projectId: 'p2', title: 'UI 디자인 피드백 반영', dueDate: inThreeDays, importance: 'mid', status: 'todo', postponedCount: 0, tokenValue: 5, sortOrder: 2, createdAt: yesterday, completedAt: null },
    { id: 't5', projectId: 'p2', title: '배포 설정', dueDate: inThreeDays, importance: 'low', status: 'done', postponedCount: 0, tokenValue: 2, sortOrder: 3, createdAt: yesterday, completedAt: today },
    { id: 't6', projectId: 'p3', title: '책 30분 읽기', dueDate: today, importance: 'mid', status: 'todo', postponedCount: 0, tokenValue: 3, sortOrder: 1, createdAt: yesterday, completedAt: null },
    { id: 't7', projectId: 'p4', title: '30분 달리기', dueDate: today, importance: 'mid', status: 'todo', postponedCount: 0, tokenValue: 4, sortOrder: 1, createdAt: yesterday, completedAt: null },
  ],
  subtasks: [
    { id: 's1', taskId: 't1', title: '서론 슬라이드 작성', status: 'done' },
    { id: 's2', taskId: 't1', title: '데이터 시각화 추가', status: 'done' },
    { id: 's3', taskId: 't1', title: '결론 및 Q&A 준비', status: 'todo' },
    { id: 's4', taskId: 't3', title: '인증 토큰 처리', status: 'done' },
    { id: 's5', taskId: 't3', title: '에러 핸들링', status: 'todo' },
  ],
  tokenHistory: [
    { id: 'l1', relatedTaskId: 't5', direction: 'earn', amount: 2, createdAt: today },
    { id: 'l2', relatedTaskId: null, direction: 'earn', amount: 10, createdAt: yesterday },
  ],
};

export function loadData(): AppData {
  if (typeof window === 'undefined') return SEED;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(SEED));
      return SEED;
    }
    return JSON.parse(raw) as AppData;
  } catch {
    return SEED;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function genId(): string {
  return Math.random().toString(36).slice(2, 10);
}
