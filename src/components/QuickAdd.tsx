'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Importance, ProjectType } from '@/lib/types';
import { theme } from '@/lib/theme';

export default function QuickAdd() {
  const { state, dispatch } = useApp();
  const t = theme[state.mode];
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ProjectType>('WORK');
  const [projectId, setProjectId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [importance, setImportance] = useState<Importance>('mid');

  const activeProjects = state.projects.filter(p => p.status === 'active' && p.type === type);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !projectId) return;
    dispatch({
      type: 'ADD_TASK',
      task: { projectId, title: title.trim(), dueDate: dueDate || null, importance, status: 'todo' },
    });
    setTitle(''); setDueDate(''); setProjectId(''); setOpen(false);
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {open && (
        <div className={`mb-3 w-80 rounded-2xl shadow-2xl border p-4 transition-colors ${t.section}`}>
          <h3 className={`font-semibold text-sm mb-3 ${t.text}`}>할 일 추가</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <input
              autoFocus
              className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none transition-colors ${t.input} ${state.mode === 'LIFE' ? 'bg-stone-50' : 'bg-white'}`}
              placeholder="할 일 내용"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <div className="flex gap-2">
              <select
                className={`flex-1 border rounded-xl px-2 py-2 text-sm focus:outline-none ${t.input} ${state.mode === 'LIFE' ? 'bg-stone-50' : 'bg-white'}`}
                value={type}
                onChange={e => { setType(e.target.value as ProjectType); setProjectId(''); }}
              >
                <option value="WORK">⚡ WORK</option>
                <option value="LIFE">🍀 LIFE</option>
              </select>
              <select
                className={`flex-1 border rounded-xl px-2 py-2 text-sm focus:outline-none ${t.input} ${state.mode === 'LIFE' ? 'bg-stone-50' : 'bg-white'}`}
                value={importance}
                onChange={e => setImportance(e.target.value as Importance)}
              >
                <option value="high">중요도 높음</option>
                <option value="mid">중요도 중간</option>
                <option value="low">중요도 낮음</option>
              </select>
            </div>
            <select
              className={`w-full border rounded-xl px-2 py-2 text-sm focus:outline-none ${t.input} ${state.mode === 'LIFE' ? 'bg-stone-50' : 'bg-white'}`}
              value={projectId}
              onChange={e => setProjectId(e.target.value)}
              required
            >
              <option value="">프로젝트 선택</option>
              {activeProjects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              type="date"
              className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none ${t.input} ${state.mode === 'LIFE' ? 'bg-stone-50' : 'bg-white'}`}
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setOpen(false)} className={`flex-1 py-2 rounded-xl text-sm border transition-colors ${t.btnOutline}`}>취소</button>
              <button type="submit" className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${t.btn}`}>추가</button>
            </div>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen(v => !v)}
        className={`w-14 h-14 rounded-full shadow-lg text-2xl flex items-center justify-center transition-all active:scale-95 ${t.btn}`}
      >
        {open ? '✕' : '＋'}
      </button>
    </div>
  );
}
