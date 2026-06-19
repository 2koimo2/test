'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ProjectType, Task, Importance } from '@/lib/types';
import { theme } from '@/lib/theme';

function progressOf(projectId: string, tasks: Task[]): number {
  const pt = tasks.filter(t => t.projectId === projectId);
  if (pt.length === 0) return 0;
  return Math.round((pt.filter(t => t.status === 'done').length / pt.length) * 100);
}

export default function ProjectsPage() {
  const { state, dispatch } = useApp();
  const t = theme[state.mode];
  const [filter, setFilter] = useState<'ALL' | 'WORK' | 'LIFE'>('ALL');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectType, setNewProjectType] = useState<ProjectType>('WORK');
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [newTaskImp, setNewTaskImp] = useState<Importance>('mid');

  const filtered = state.projects.filter(p => p.status === 'active' && (filter === 'ALL' || p.type === filter));
  const selected = selectedProject ? state.projects.find(p => p.id === selectedProject) : null;
  const selectedTasks = selectedProject ? state.tasks.filter(t => t.projectId === selectedProject) : [];

  function addProject() {
    if (!newProjectName.trim()) return;
    dispatch({ type: 'ADD_PROJECT', project: { name: newProjectName.trim(), type: newProjectType, color: '#000000', status: 'active' } });
    setNewProjectName(''); setShowAddProject(false);
  }

  function addTask() {
    if (!newTaskTitle.trim() || !selectedProject) return;
    dispatch({ type: 'ADD_TASK', task: { projectId: selectedProject, title: newTaskTitle.trim(), dueDate: newTaskDue || null, importance: newTaskImp, status: 'todo' } });
    setNewTaskTitle(''); setNewTaskDue(''); setAddingTask(false);
  }

  const inputClass = `border rounded-xl px-3 py-2 text-sm focus:outline-none transition-colors ${t.input} ${state.mode === 'LIFE' ? 'bg-stone-50' : 'bg-white'}`;

  return (
    <main className={`min-h-screen transition-colors duration-300 ${t.page}`}>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className={`text-xl font-bold ${t.text}`}>프로젝트</h1>
          <button onClick={() => setShowAddProject(true)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${t.btn}`}>
            + 새 프로젝트
          </button>
        </div>

        {showAddProject && (
          <div className={`mb-6 rounded-2xl border p-4 ${t.section}`}>
            <h3 className={`font-semibold text-sm mb-3 ${t.text}`}>새 프로젝트</h3>
            <div className="flex flex-col gap-3">
              <input autoFocus className={inputClass} placeholder="프로젝트 이름" value={newProjectName}
                onChange={e => setNewProjectName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addProject()} />
              <select className={inputClass} value={newProjectType} onChange={e => setNewProjectType(e.target.value as ProjectType)}>
                <option value="WORK">⚡ WORK</option>
                <option value="LIFE">🍀 LIFE</option>
              </select>
              <div className="flex gap-2">
                <button onClick={() => setShowAddProject(false)} className={`flex-1 py-2 rounded-xl text-sm border transition-colors ${t.btnOutline}`}>취소</button>
                <button onClick={addProject} className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${t.btn}`}>만들기</button>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2 mb-5">
          {(['ALL', 'WORK', 'LIFE'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-sm transition-colors ${filter === f ? t.filter : t.filterInactive}`}>
              {f === 'ALL' ? '전체' : f === 'WORK' ? '⚡ WORK' : '🍀 LIFE'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            {filtered.map(p => {
              const prog = progressOf(p.id, state.tasks);
              const isSelected = selectedProject === p.id;
              const taskCount = state.tasks.filter(t => t.projectId === p.id).length;
              return (
                <button key={p.id} onClick={() => setSelectedProject(isSelected ? null : p.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${isSelected ? t.cardSelected : t.card}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium truncate ${isSelected
                      ? state.mode === 'WORK' ? 'text-white' : 'text-amber-50'
                      : t.text}`}>{p.name}</span>
                    <span className={`text-xs ml-2 shrink-0 ${isSelected
                      ? state.mode === 'WORK' ? 'text-white/60' : 'text-amber-50/60'
                      : t.textMuted}`}>{p.type === 'WORK' ? '⚡' : '🍀'} {taskCount}개</span>
                  </div>
                  <div className={`h-1 rounded-full overflow-hidden ${isSelected
                    ? state.mode === 'WORK' ? 'bg-white/20' : 'bg-amber-50/20'
                    : t.bar}`}>
                    <div className={`h-full rounded-full transition-all ${isSelected
                      ? state.mode === 'WORK' ? 'bg-white' : 'bg-amber-200'
                      : t.barFill}`} style={{ width: `${prog}%` }} />
                  </div>
                  <p className={`text-xs mt-1 ${isSelected
                    ? state.mode === 'WORK' ? 'text-white/50' : 'text-amber-50/50'
                    : t.textMuted}`}>{prog}% 완료</p>
                </button>
              );
            })}
            {filtered.length === 0 && <p className={`text-sm text-center py-8 ${t.textMuted}`}>프로젝트가 없어요</p>}
          </div>

          {selected && (
            <div className={`md:col-span-2 rounded-2xl border p-5 ${t.section}`}>
              <div className={`flex items-center gap-3 mb-4 pb-4 border-b ${state.mode === 'WORK' ? 'border-gray-100' : 'border-stone-200'}`}>
                <h2 className={`font-semibold flex-1 ${t.text}`}>{selected.name}</h2>
                <span className={`text-xs px-2 py-1 rounded-full border ${
                  selected.type === 'WORK'
                    ? state.mode === 'WORK' ? 'border-black text-black' : 'border-stone-700 text-stone-700'
                    : state.mode === 'WORK' ? 'border-gray-400 text-gray-600' : 'border-stone-400 text-stone-600'
                }`}>{selected.type === 'WORK' ? '⚡ WORK' : '🍀 LIFE'}</span>
                <span className={`text-sm tabular-nums ${t.textSub}`}>{progressOf(selected.id, state.tasks)}%</span>
              </div>

              <div className="mb-4">
                {selectedTasks.length === 0 && <p className={`text-sm text-center py-8 ${t.textMuted}`}>할 일을 추가해보세요</p>}
                {selectedTasks.map(task => (
                  <div key={task.id} className={`flex items-center gap-3 py-2.5 border-b last:border-0 ${state.mode === 'WORK' ? 'border-gray-50' : 'border-stone-100'}`}>
                    <button
                      onClick={() => dispatch({ type: task.status === 'done' ? 'UNDO_TASK' : 'COMPLETE_TASK', taskId: task.id })}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        task.status === 'done'
                          ? state.mode === 'WORK' ? 'bg-black border-black text-white' : 'bg-stone-700 border-stone-700 text-amber-50'
                          : state.mode === 'WORK' ? 'border-gray-300 hover:border-black' : 'border-stone-300 hover:border-stone-700'
                      }`}
                    >
                      {task.status === 'done' && <span className="text-xs">✓</span>}
                    </button>
                    <span className={`flex-1 text-sm ${task.status === 'done' ? `line-through ${t.textMuted}` : t.text}`}>{task.title}</span>
                    {task.dueDate && <span className={`text-xs tabular-nums ${t.textMuted}`}>{task.dueDate}</span>}
                    <span className={`text-xs w-8 text-right ${t.textMuted}`}>
                      {task.importance === 'high' ? '높음' : task.importance === 'mid' ? '중간' : '낮음'}
                    </span>
                  </div>
                ))}
              </div>

              {addingTask ? (
                <div className={`flex flex-col gap-2 p-3 rounded-xl ${t.addForm}`}>
                  <input autoFocus className={inputClass} placeholder="할 일 내용" value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} />
                  <div className="flex gap-2">
                    <input type="date" className={`flex-1 ${inputClass}`} value={newTaskDue} onChange={e => setNewTaskDue(e.target.value)} />
                    <select className={`flex-1 ${inputClass}`} value={newTaskImp} onChange={e => setNewTaskImp(e.target.value as Importance)}>
                      <option value="high">높음</option>
                      <option value="mid">중간</option>
                      <option value="low">낮음</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setAddingTask(false)} className={`flex-1 py-1.5 rounded-xl text-sm border transition-colors ${t.btnOutline}`}>취소</button>
                    <button onClick={addTask} className={`flex-1 py-1.5 rounded-xl text-sm font-medium transition-colors ${t.btn}`}>추가</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setAddingTask(true)} className={`w-full py-2.5 border rounded-xl text-sm transition-colors ${t.btnDanger}`}>
                  + 할 일 추가
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
