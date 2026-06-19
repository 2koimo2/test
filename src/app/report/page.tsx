'use client';

import { useApp } from '@/context/AppContext';
import { theme } from '@/lib/theme';

export default function ReportPage() {
  const { state } = useApp();
  const t = theme[state.mode];
  const isWork = state.mode === 'WORK';

  const workProjects = new Set(state.projects.filter(p => p.type === 'WORK').map(p => p.id));
  const lifeProjects = new Set(state.projects.filter(p => p.type === 'LIFE').map(p => p.id));

  const doneTasks = state.tasks.filter(t => t.status === 'done');
  const workDone = doneTasks.filter(t => workProjects.has(t.projectId)).length;
  const lifeDone = doneTasks.filter(t => lifeProjects.has(t.projectId)).length;
  const total = workDone + lifeDone;

  const workPct = total === 0 ? 50 : Math.round((workDone / total) * 100);
  const lifePct = total === 0 ? 50 : 100 - workPct;

  const earned = state.tokenHistory.filter(l => l.direction === 'earn').reduce((s, l) => s + l.amount, 0);
  const spent = state.tokenHistory.filter(l => l.direction === 'spend').reduce((s, l) => s + l.amount, 0);

  function balanceFeedback(): string {
    if (total === 0) return '아직 완료한 활동이 없어요. 오늘 첫 번째 할 일을 완료해보세요.';
    if (workPct >= 80) return '이번 주는 일에 많이 집중했네요. 잠깐 힐링 타임은 어때요?';
    if (lifePct >= 80) return '힐링 활동을 즐기고 있군요. WORK도 조금씩 챙겨보세요.';
    return '일과 삶의 균형이 좋아요. 이 페이스를 유지해봐요.';
  }

  const dividerClass = isWork ? 'border-gray-50' : 'border-stone-100';

  return (
    <main className={`min-h-screen transition-colors duration-300 ${t.page}`}>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
        <h1 className={`text-xl font-bold ${t.text}`}>리포트</h1>

        {/* 밸런스 차트 */}
        <section className={`rounded-2xl border p-6 ${t.section}`}>
          <h2 className={`text-xs font-semibold uppercase tracking-widest mb-4 ${t.textSub}`}>라이프 밸런스</h2>
          <div className={`flex h-10 rounded-xl overflow-hidden mb-4 border ${isWork ? 'border-gray-200' : 'border-stone-200'}`}>
            <div
              className={`h-full flex items-center justify-center text-xs font-medium transition-all duration-700 ${isWork ? 'bg-black text-white' : 'bg-stone-700 text-amber-50'}`}
              style={{ width: `${workPct}%` }}
            >
              {workPct > 15 && `⚡ ${workPct}%`}
            </div>
            <div
              className={`h-full flex items-center justify-center text-xs font-medium transition-all duration-700 ${isWork ? 'bg-gray-200 text-gray-700' : 'bg-stone-300 text-stone-800'}`}
              style={{ width: `${lifePct}%` }}
            >
              {lifePct > 15 && `🍀 ${lifePct}%`}
            </div>
          </div>
          <div className="flex gap-6 text-sm mb-4">
            <span className={`flex items-center gap-2 ${t.text}`}>
              <span className={`w-3 h-3 rounded-sm inline-block ${isWork ? 'bg-black' : 'bg-stone-700'}`} /> WORK {workDone}개
            </span>
            <span className={`flex items-center gap-2 ${t.textSub}`}>
              <span className={`w-3 h-3 rounded-sm inline-block ${isWork ? 'bg-gray-300' : 'bg-stone-300'}`} /> LIFE {lifeDone}개
            </span>
          </div>
          <div className={`p-4 rounded-xl border ${isWork ? 'bg-gray-50 border-gray-100' : 'bg-stone-100 border-stone-200'}`}>
            <p className={`text-sm ${t.textSub}`}>{balanceFeedback()}</p>
          </div>
        </section>

        {/* 토큰 통계 */}
        <section className={`rounded-2xl border p-6 ${t.section}`}>
          <h2 className={`text-xs font-semibold uppercase tracking-widest mb-4 ${t.textSub}`}>토큰 이력</h2>
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className={`text-center p-3 rounded-xl ${isWork ? 'bg-black text-white' : 'bg-stone-800 text-amber-50'}`}>
              <p className="text-2xl font-bold tabular-nums">+{earned}</p>
              <p className={`text-xs mt-1 ${isWork ? 'text-white/60' : 'text-amber-50/60'}`}>총 획득</p>
            </div>
            <div className={`text-center p-3 rounded-xl ${isWork ? 'bg-gray-100' : 'bg-stone-200'}`}>
              <p className={`text-2xl font-bold tabular-nums ${t.text}`}>-{spent}</p>
              <p className={`text-xs mt-1 ${t.textMuted}`}>총 소비</p>
            </div>
            <div className={`text-center p-3 rounded-xl border ${isWork ? 'border-gray-200' : 'border-stone-200'}`}>
              <p className={`text-2xl font-bold tabular-nums ${t.text}`}>{state.tokens}</p>
              <p className={`text-xs mt-1 ${t.textMuted}`}>🪙 보유</p>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto">
            {state.tokenHistory.length === 0 && (
              <p className={`text-sm text-center py-4 ${t.textMuted}`}>토큰 이력이 없어요</p>
            )}
            {[...state.tokenHistory].reverse().map(log => {
              const task = log.relatedTaskId ? state.tasks.find(tk => tk.id === log.relatedTaskId) : null;
              return (
                <div key={log.id} className={`flex items-center gap-3 py-2.5 border-b last:border-0 ${dividerClass}`}>
                  <span className={`text-sm font-semibold tabular-nums w-12 shrink-0 ${log.direction === 'earn' ? t.text : t.textSub}`}>
                    {log.direction === 'earn' ? '+' : '-'}{log.amount}🪙
                  </span>
                  <span className={`text-sm flex-1 truncate ${t.text}`}>{task ? task.title : '수동 조정'}</span>
                  <span className={`text-xs tabular-nums shrink-0 ${t.textMuted}`}>{log.createdAt.split('T')[0]}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 프로젝트별 현황 */}
        <section className={`rounded-2xl border p-6 ${t.section}`}>
          <h2 className={`text-xs font-semibold uppercase tracking-widest mb-4 ${t.textSub}`}>프로젝트별 현황</h2>
          <div className="space-y-4">
            {state.projects.filter(p => p.status === 'active').map(p => {
              const pt = state.tasks.filter(tk => tk.projectId === p.id);
              const done = pt.filter(tk => tk.status === 'done').length;
              const pct = pt.length === 0 ? 0 : Math.round((done / pt.length) * 100);
              return (
                <div key={p.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${t.textMuted}`}>{p.type === 'WORK' ? '⚡' : '🍀'}</span>
                      <span className={`text-sm ${t.text}`}>{p.name}</span>
                    </div>
                    <span className={`text-xs tabular-nums ${t.textMuted}`}>{done}/{pt.length}</span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${t.bar}`}>
                    <div className={`h-full rounded-full transition-all duration-500 ${t.barFill}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
