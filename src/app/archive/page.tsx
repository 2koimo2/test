'use client';

import { useApp } from '@/context/AppContext';
import { theme } from '@/lib/theme';

const BADGES = [
  { key: 'done_10', label: '첫 10개 완료', desc: '할 일 10개 완료', check: (done: number) => done >= 10 },
  { key: 'done_50', label: '50개 달성', desc: '할 일 50개 완료', check: (done: number) => done >= 50 },
  { key: 'done_100', label: '100개 완료', desc: '할 일 100개 완료', check: (done: number) => done >= 100 },
  { key: 'life_5', label: 'LIFE 시작', desc: 'LIFE 5개 완료', check: (_: number, lifeDone: number) => lifeDone >= 5 },
  { key: 'life_20', label: 'LIFE 루틴', desc: 'LIFE 20개 완료', check: (_: number, lifeDone: number) => lifeDone >= 20 },
  { key: 'token_50', label: '토큰 부자', desc: '토큰 50개 이상 보유', check: (_: number, __: number, tokens: number) => tokens >= 50 },
];

export default function ArchivePage() {
  const { state } = useApp();
  const t = theme[state.mode];
  const isWork = state.mode === 'WORK';

  const workProjectIds = new Set(state.projects.filter(p => p.type === 'WORK').map(p => p.id));
  const lifeProjectIds = new Set(state.projects.filter(p => p.type === 'LIFE').map(p => p.id));

  const doneTasks = state.tasks
    .filter(tk => tk.status === 'done' && tk.completedAt)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));

  const workDone = doneTasks.filter(tk => workProjectIds.has(tk.projectId)).length;
  const lifeDone = doneTasks.filter(tk => lifeProjectIds.has(tk.projectId)).length;
  const projectMap = Object.fromEntries(state.projects.map(p => [p.id, p]));

  const groups: Record<string, typeof doneTasks> = {};
  doneTasks.forEach(tk => {
    const date = (tk.completedAt ?? '').split('T')[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(tk);
  });

  const dividerClass = isWork ? 'border-gray-50' : 'border-stone-100';

  return (
    <main className={`min-h-screen transition-colors duration-300 ${t.page}`}>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
        <h1 className={`text-xl font-bold ${t.text}`}>보관함</h1>

        {/* 요약 */}
        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-2xl p-4 ${isWork ? 'bg-black text-white' : 'bg-stone-800 text-amber-50'}`}>
            <p className="text-3xl font-bold tabular-nums">{workDone}</p>
            <p className={`text-xs mt-1 ${isWork ? 'text-white/60' : 'text-amber-50/60'}`}>⚡ WORK 완료</p>
          </div>
          <div className={`rounded-2xl p-4 ${isWork ? 'bg-gray-100' : 'bg-stone-200'}`}>
            <p className={`text-3xl font-bold tabular-nums ${t.text}`}>{lifeDone}</p>
            <p className={`text-xs mt-1 ${t.textMuted}`}>🍀 LIFE 완료</p>
          </div>
        </div>

        {/* 명예의 전당 */}
        <section className={`rounded-2xl border p-6 ${t.section}`}>
          <h2 className={`text-xs font-semibold uppercase tracking-widest mb-4 ${t.textSub}`}>명예의 전당</h2>
          <div className="grid grid-cols-2 gap-2">
            {BADGES.map(badge => {
              const earned = badge.check(doneTasks.length, lifeDone, state.tokens);
              return (
                <div
                  key={badge.key}
                  className={`p-3 rounded-xl border transition-all ${
                    earned
                      ? isWork ? 'bg-black border-black text-white' : 'bg-stone-700 border-stone-700 text-amber-50'
                      : isWork ? 'bg-white border-gray-200 text-gray-400' : 'bg-stone-50 border-stone-200 text-stone-400'
                  }`}
                >
                  <p className={`text-sm font-medium ${earned ? (isWork ? 'text-white' : 'text-amber-50') : t.textMuted}`}>{badge.label}</p>
                  <p className={`text-xs mt-0.5 ${earned ? (isWork ? 'text-white/60' : 'text-amber-50/60') : isWork ? 'text-gray-300' : 'text-stone-300'}`}>{badge.desc}</p>
                  {earned && <p className={`text-xs mt-1 ${isWork ? 'text-white/80' : 'text-amber-200'}`}>✓ 달성</p>}
                </div>
              );
            })}
          </div>
        </section>

        {/* 완료 타임라인 */}
        <section className={`rounded-2xl border p-6 ${t.section}`}>
          <h2 className={`text-xs font-semibold uppercase tracking-widest mb-4 ${t.textSub}`}>완료 타임라인</h2>
          {doneTasks.length === 0 ? (
            <p className={`text-sm text-center py-8 ${t.textMuted}`}>아직 완료된 할 일이 없어요.</p>
          ) : (
            <div className="space-y-6">
              {Object.entries(groups).map(([date, tasks]) => (
                <div key={date}>
                  <p className={`text-xs font-semibold uppercase tracking-widest mb-2 tabular-nums ${t.textMuted}`}>{date}</p>
                  <div>
                    {tasks.map(task => {
                      const project = projectMap[task.projectId];
                      return (
                        <div key={task.id} className={`flex items-center gap-3 py-2.5 border-b last:border-0 ${dividerClass}`}>
                          <span className={`text-xs shrink-0 ${t.textMuted}`}>{project?.type === 'WORK' ? '⚡' : '🍀'}</span>
                          <span className={`text-sm line-through flex-1 truncate ${t.textSub}`}>{task.title}</span>
                          <span className={`text-xs shrink-0 ${t.textMuted}`}>{project?.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
