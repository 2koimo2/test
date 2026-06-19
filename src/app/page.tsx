'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { getWorkRecommendations, getLifeRecommendations, getTodayProgress } from '@/lib/priority';
import { Task, Project } from '@/lib/types';
import { theme } from '@/lib/theme';

const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

function getWeekDates(): Date[] {
  const today = new Date();
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());
  sunday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d;
  });
}

function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0];
}

function daysLabel(dueDate: string | null): string {
  if (!dueDate) return '';
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(dueDate + 'T00:00:00');
  const diff = Math.floor((d.getTime() - now.getTime()) / 86400000);
  if (diff < 0) return `D+${Math.abs(diff)}`;
  if (diff === 0) return 'D-day';
  return `D-${diff}`;
}

function WeeklyCard({
  date, tasks, projectMap, isToday, isPast,
}: {
  date: Date; tasks: Task[]; projectMap: Record<string, Project>; isToday: boolean; isPast: boolean;
}) {
  const { state, dispatch } = useApp();
  const t = theme[state.mode];
  const doneTasks = tasks.filter(t => t.status === 'done');
  const visibleTasks = tasks.slice(0, 3);
  const remaining = tasks.length - 3;

  const cardClass = isToday ? t.weekToday : isPast
    ? `${t.weekPast} ${state.mode === 'WORK' ? 'text-gray-400' : 'text-stone-400'}`
    : `${t.weekFuture} ${t.text}`;

  return (
    <div className={`flex-shrink-0 w-36 rounded-2xl border p-3 flex flex-col gap-2 transition-all duration-300 ${cardClass}`}>
      <div className="flex items-baseline justify-between">
        <span className={`text-xs font-semibold ${isToday ? t.weekTodayMuted : isPast
          ? state.mode === 'WORK' ? 'text-gray-400' : 'text-stone-400'
          : t.textMuted}`}>
          {DAY_LABELS[date.getDay()]}요일
        </span>
        <span className={`text-lg font-bold leading-none ${isToday ? t.weekTodayText : isPast
          ? state.mode === 'WORK' ? 'text-gray-400' : 'text-stone-400'
          : t.text}`}>
          {date.getDate()}
        </span>
      </div>

      {tasks.length > 0 && (
        <div className={`h-1 rounded-full overflow-hidden ${isToday ? t.weekTodayBar : t.bar}`}>
          <div
            className={`h-full rounded-full transition-all ${isToday ? t.weekTodayBarFill : t.barFill}`}
            style={{ width: tasks.length ? `${(doneTasks.length / tasks.length) * 100}%` : '0%' }}
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5 flex-1">
        {tasks.length === 0 ? (
          <p className={`text-xs ${isToday ? t.weekTodayMuted : state.mode === 'WORK' ? 'text-gray-300' : 'text-stone-300'}`}>
            할 일 없음
          </p>
        ) : (
          <>
            {visibleTasks.map(task => {
              const proj = projectMap[task.projectId];
              const isDone = task.status === 'done';
              return (
                <button
                  key={task.id}
                  onClick={() => dispatch({ type: isDone ? 'UNDO_TASK' : 'COMPLETE_TASK', taskId: task.id })}
                  className="flex items-start gap-1.5 text-left group"
                >
                  <span className={`mt-0.5 w-3 h-3 rounded-sm border shrink-0 flex items-center justify-center transition-colors ${
                    isDone
                      ? `${t.weekTodayCheck} ${isToday ? '' : t.barFill.replace('bg-', 'bg-') + ' border-' + (state.mode === 'WORK' ? 'black' : 'stone-600')}`
                      : isToday
                      ? 'border-white/50 group-hover:border-white'
                      : `${t.bar.replace('bg-', 'border-')} group-hover:border-current`
                  } ${isDone && !isToday ? (state.mode === 'WORK' ? 'bg-black border-black' : 'bg-stone-600 border-stone-600') : ''}`}>
                    {isDone && (
                      <svg className={`w-2 h-2 ${isToday ? t.weekTodayCheckIcon : 'text-white'}`} viewBox="0 0 8 8" fill="none">
                        <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </span>
                  <span className={`text-xs leading-tight flex-1 min-w-0 truncate ${
                    isDone
                      ? isToday ? `line-through ${t.weekTodayMuted}` : `line-through ${t.textMuted}`
                      : isToday ? t.weekTodayText : isPast ? t.textSub : t.text
                  }`}>
                    {proj?.type === 'WORK' ? '⚡' : '🍀'} {task.title}
                  </span>
                </button>
              );
            })}
            {remaining > 0 && (
              <p className={`text-xs ${isToday ? t.weekTodayMuted : t.textMuted}`}>+{remaining}개 더</p>
            )}
          </>
        )}
      </div>

      {tasks.length > 0 && (
        <p className={`text-xs font-medium ${isToday ? t.weekTodayMuted : t.textMuted}`}>
          {doneTasks.length}/{tasks.length} 완료
        </p>
      )}
    </div>
  );
}

function WorkTaskCard({ task, project }: { task: Task; project: Project }) {
  const { state, dispatch } = useApp();
  const t = theme[state.mode];
  const subtasks = state.subtasks.filter(s => s.taskId === task.id);
  const doneSub = subtasks.filter(s => s.status === 'done').length;
  const [expanded, setExpanded] = useState(false);

  const dLabel = daysLabel(task.dueDate);
  const isOverdue = task.dueDate && task.dueDate < new Date().toISOString().split('T')[0];

  return (
    <div className={`rounded-2xl border p-4 transition-colors ${t.card}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => dispatch({ type: 'COMPLETE_TASK', taskId: task.id })}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
            state.mode === 'WORK' ? 'border-gray-300 hover:border-black' : 'border-stone-300 hover:border-stone-700'
          }`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs truncate ${t.textMuted}`}>{project.name}</span>
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded border ${
              task.importance === 'high' ? t.tag : task.importance === 'mid' ? t.tagMid : t.tagLow
            }`}>
              {task.importance === 'high' ? '높음' : task.importance === 'mid' ? '중간' : '낮음'}
            </span>
            {dLabel && (
              <span className={`text-xs font-medium ${isOverdue ? t.text + ' font-bold' : t.textMuted}`}>
                {isOverdue && '⚠ '}{dLabel}
              </span>
            )}
          </div>
          <p className={`mt-1.5 text-sm font-medium ${t.text}`}>{task.title}</p>
          {subtasks.length > 0 && (
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <div className={`flex-1 h-1 rounded-full overflow-hidden ${t.bar}`}>
                  <div className={`h-full rounded-full transition-all ${t.barFill}`} style={{ width: `${(doneSub / subtasks.length) * 100}%` }} />
                </div>
                <span className={`text-xs ${t.textMuted}`}>{doneSub}/{subtasks.length}</span>
                <button onClick={() => setExpanded(v => !v)} className={`text-xs underline ${t.textSub}`}>
                  {expanded ? '접기' : '펼치기'}
                </button>
              </div>
              {expanded && (
                <ul className="mt-2 space-y-1">
                  {subtasks.map(s => (
                    <li key={s.id} className="flex items-center gap-2">
                      <button
                        onClick={() => dispatch({ type: 'TOGGLE_SUBTASK', subtaskId: s.id })}
                        className={`w-4 h-4 rounded border flex items-center justify-center text-xs transition-colors ${
                          s.status === 'done'
                            ? state.mode === 'WORK' ? 'bg-black border-black text-white' : 'bg-stone-700 border-stone-700 text-amber-50'
                            : state.mode === 'WORK' ? 'border-gray-300 hover:border-black' : 'border-stone-300 hover:border-stone-700'
                        }`}
                      >
                        {s.status === 'done' && '✓'}
                      </button>
                      <span className={`text-xs ${s.status === 'done' ? `line-through ${t.textMuted}` : t.text}`}>{s.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className={`text-xs ${t.textSub}`}>+{task.tokenValue}🪙</span>
          <button
            onClick={() => {
              const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
              dispatch({ type: 'POSTPONE_TASK', taskId: task.id, dueDate: tomorrow });
            }}
            className={`text-xs ${t.textMuted} hover:${t.text.replace('text-', 'text-')}`}
          >
            미루기
          </button>
        </div>
      </div>
    </div>
  );
}

function LifeTaskCard({ task, project }: { task: Task; project: Project }) {
  const { state, dispatch } = useApp();
  const t = theme[state.mode];
  const canAfford = state.tokens >= task.tokenValue;

  return (
    <div className={`rounded-2xl border p-4 transition-colors ${t.card}`}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <p className={`text-xs ${t.textMuted}`}>{project.name}</p>
          <p className={`text-sm font-medium mt-0.5 ${t.text}`}>{task.title}</p>
        </div>
        <button
          onClick={() => { if (canAfford) dispatch({ type: 'COMPLETE_TASK', taskId: task.id }); }}
          disabled={!canAfford}
          className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
            canAfford ? t.btn : `${state.mode === 'WORK' ? 'bg-white text-gray-300 border-gray-200' : 'bg-stone-100 text-stone-300 border-stone-200'} cursor-not-allowed`
          }`}
        >
          -{task.tokenValue}🪙
        </button>
      </div>
      {!canAfford && (
        <p className={`mt-2 text-xs ${t.textMuted}`}>토큰 {task.tokenValue - state.tokens}개 부족 — WORK를 먼저 완료하세요</p>
      )}
    </div>
  );
}

export default function Home() {
  const { state } = useApp();
  const t = theme[state.mode];
  const isWork = state.mode === 'WORK';

  const progress = getTodayProgress(state.tasks, state.projects);
  const workTasks = getWorkRecommendations(state.tasks, state.projects);
  const lifeTasks = getLifeRecommendations(state.tasks, state.projects);
  const projectMap = Object.fromEntries(state.projects.map(p => [p.id, p]));
  const weekDates = getWeekDates();
  const todayStr = toDateStr(new Date());

  function getMessage(): string {
    if (isWork) {
      if (progress >= 80) return '오늘 정말 잘 하고 있어요. 슬슬 힐링 타임도 챙겨보세요.';
      if (progress >= 50) return '절반 이상 완료. 계속 달려봐요.';
      if (new Date().getHours() >= 15) return '오후가 지나가고 있어요. 조금만 더 집중해봐요.';
      return '오늘도 화이팅. 가장 중요한 일부터 시작해봐요.';
    }
    return '지금은 힐링 타임. 충분히 쉬어야 더 잘 달릴 수 있어요.';
  }

  return (
    <main className={`min-h-screen transition-colors duration-300 ${t.page}`}>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">

        {/* 오늘의 달성률 */}
        <section className={`rounded-2xl p-6 transition-colors duration-300 ${t.hero}`}>
          <p className={`text-xs font-medium mb-2 uppercase tracking-widest ${isWork ? 'text-white/60' : 'text-amber-200/70'}`}>
            오늘의 달성률
          </p>
          <div className="flex items-center gap-4 mb-4">
            <div className={`flex-1 h-2 rounded-full overflow-hidden ${t.heroBar}`}>
              <div className={`h-full rounded-full transition-all duration-700 ${t.heroBarFill}`} style={{ width: `${progress}%` }} />
            </div>
            <span className={`text-3xl font-bold tabular-nums ${isWork ? 'text-white' : 'text-amber-100'}`}>{progress}%</span>
          </div>
          <p className={`text-sm ${isWork ? 'text-white/70' : 'text-amber-200/80'}`}>{getMessage()}</p>
        </section>

        {/* 이번 주 */}
        <section>
          <h2 className={`text-xs font-semibold mb-3 uppercase tracking-widest ${t.textSub}`}>이번 주</h2>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {weekDates.map(date => {
              const dateStr = toDateStr(date);
              const dayTasks = state.tasks.filter(t => t.dueDate === dateStr);
              return (
                <WeeklyCard
                  key={dateStr}
                  date={date}
                  tasks={dayTasks}
                  projectMap={projectMap}
                  isToday={dateStr === todayStr}
                  isPast={dateStr < todayStr}
                />
              );
            })}
          </div>
        </section>

        {/* WORK / LIFE 피드 */}
        {isWork ? (
          <section>
            <div className="flex items-baseline gap-2 mb-3">
              <h2 className={`text-xs font-semibold uppercase tracking-widest ${t.text}`}>⚡ 지금 할 일</h2>
              <span className={`text-xs ${t.textMuted}`}>우선순위 자동 정렬</span>
            </div>
            {workTasks.length === 0 ? (
              <div className={`py-12 text-center text-sm border border-dashed rounded-2xl ${t.textMuted} ${isWork ? 'border-gray-200' : 'border-stone-200'}`}>
                모든 WORK 할 일을 완료했어요 🎉
              </div>
            ) : (
              <div className="space-y-2">
                {workTasks.map(task => <WorkTaskCard key={task.id} task={task} project={projectMap[task.projectId]} />)}
              </div>
            )}
          </section>
        ) : (
          <section>
            <div className="flex items-baseline gap-2 mb-3">
              <h2 className={`text-xs font-semibold uppercase tracking-widest ${t.text}`}>🍀 오늘의 충전</h2>
              <span className={`text-xs ${t.textMuted}`}>토큰 소비</span>
            </div>
            {lifeTasks.length === 0 ? (
              <div className={`py-12 text-center text-sm border border-dashed rounded-2xl ${t.textMuted} border-stone-200`}>
                LIFE 할 일을 추가해보세요 🌱
              </div>
            ) : (
              <div className="space-y-2">
                {lifeTasks.map(task => <LifeTaskCard key={task.id} task={task} project={projectMap[task.projectId]} />)}
              </div>
            )}
          </section>
        )}

        {/* 반대 모드 힌트 */}
        <section className="opacity-20 pointer-events-none select-none">
          <h2 className={`text-xs font-semibold uppercase tracking-widest mb-2 ${t.textSub}`}>
            {isWork ? '🍀 힐링 모드에서 표시' : '⚡ 생산성 모드에서 표시'}
          </h2>
          <div className={`h-14 rounded-2xl ${isWork ? 'bg-gray-100' : 'bg-stone-200'}`} />
        </section>
      </div>
    </main>
  );
}
