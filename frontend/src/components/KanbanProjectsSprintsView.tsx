import React, { useEffect, useState } from 'react';
import { Plus, Columns3, FolderPlus, Zap, MessageCircle } from 'lucide-react';
import { apiClient } from '../services/api';

const COLUMNS = ['BACKLOG', 'TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE'];

export const KanbanProjectsSprintsView: React.FC<{ workspaceId: number; roleName: string }> = ({ workspaceId, roleName }) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [sprints, setSprints] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [subTab, setSubTab] = useState<'kanban' | 'projects' | 'sprints'>('kanban');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPoints, setNewTaskPoints] = useState(3);
  const [newProjKey, setNewProjKey] = useState('');
  const [newProjName, setNewProjName] = useState('');
  const [newSprintName, setNewSprintName] = useState('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [error, setError] = useState('');

  const canWrite = roleName !== 'VIEWER';
  const canManage = ['SUPER_ADMIN', 'WORKSPACE_OWNER', 'PROJECT_MANAGER'].includes(roleName);

  const loadAll = async () => {
    setError('');
    try {
      const [p, s, t] = await Promise.all([
        apiClient.get(`/workspaces/${workspaceId}/projects`),
        apiClient.get(`/workspaces/${workspaceId}/sprints`),
        apiClient.get(`/workspaces/${workspaceId}/tasks`, { params: { projectId: selectedProjectId || undefined, q: search || undefined } }),
      ]);
      const pList = p.data?.data || [];
      setProjects(pList);
      setSprints(s.data?.data || []);
      setTasks(t.data?.data || []);
      if (!selectedProjectId && pList.length > 0) setSelectedProjectId(pList[0].id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to load workspace deliverables.');
    }
  };

  useEffect(() => { setSelectedProjectId(null); loadAll(); }, [workspaceId]);

  const moveTaskOptimistically = async (task: any, nextStatus: string) => {
    if (!canWrite || task.status === nextStatus) return;
    setError('');
    const previousSnapshot = tasks;
    // Optimistic UI update
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    try {
      const res = await apiClient.patch(`/workspaces/${workspaceId}/tasks/${task.id}/move`, {
        status: nextStatus,
        expectedVersion: task.version,
      });
      const updated = res.data?.data;
      if (updated) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      }
    } catch (err: any) {
      // Automatic optimistic UI rollback on server conflict or permission rejection
      setTasks(previousSnapshot);
      setError(err.response?.data?.message || 'Move rejected — board state rolled back.');
    }
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetProject = selectedProjectId || projects[0]?.id;
    if (!targetProject) return;
    try {
      await apiClient.post(`/workspaces/${workspaceId}/tasks`, {
        projectId: targetProject,
        sprintId: sprints[0]?.id || null,
        title: newTaskTitle,
        storyPoints: newTaskPoints,
        priority: 'HIGH',
      });
      setNewTaskTitle('');
      loadAll();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to create task.');
    }
  };

  const openTaskDetails = async (t: any) => {
    setSelectedTask(t);
    const res = await apiClient.get(`/workspaces/${workspaceId}/tasks/${t.id}/comments`);
    setComments(res.data?.data || []);
  };

  const postComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    await apiClient.post(`/workspaces/${workspaceId}/tasks/${selectedTask.id}/comments`, { body: commentBody });
    setCommentBody('');
    openTaskDetails(selectedTask);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-xl font-bold">Projects, Agile Sprints & Drag-and-Drop Kanban</h2>
          <p className="text-xs text-slate-400">Optimistic UI moves with server-side <code className="text-indigo-300">@Version</code> lock & automatic rollback</p>
        </div>
        <div className="flex gap-2">
          {[
            { id: 'kanban', label: 'Kanban Board', icon: Columns3 },
            { id: 'projects', label: 'Projects', icon: FolderPlus },
            { id: 'sprints', label: 'Sprints', icon: Zap },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => setSubTab(t.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${subTab === t.id ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'}`}>
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs">{error}</div>}

      {subTab === 'kanban' && (
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <select value={selectedProjectId ?? ''} onChange={(e) => setSelectedProjectId(e.target.value ? Number(e.target.value) : null)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <option value="">All Workspace Projects</option>
              {projects.map((p) => <option key={p.id} value={p.id}>[{p.projectKey}] {p.name}</option>)}
            </select>
            <input placeholder="Filter tasks..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs" />
            <button onClick={loadAll} className="px-3 py-2 rounded-xl bg-slate-800 text-xs font-semibold">Apply Filter</button>

            {canWrite && (
              <form onSubmit={createTask} className="flex flex-1 min-w-[260px] gap-2">
                <input required placeholder="Quick add task title..." value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs" />
                <input type="number" min={1} max={21} value={newTaskPoints} onChange={(e) => setNewTaskPoints(Number(e.target.value))}
                  className="w-16 px-2 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs" />
                <button type="submit" className="px-3 py-2 rounded-xl bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Task
                </button>
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col);
              return (
                <div
                  key={col}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const idStr = e.dataTransfer.getData('text/task-id');
                    const dragged = tasks.find((tk) => String(tk.id) === idStr);
                    if (dragged) moveTaskOptimistically(dragged, col);
                  }}
                  className="bg-slate-900/75 border border-slate-800 rounded-xl p-3 min-h-[340px] flex flex-col gap-2"
                >
                  <div className="flex justify-between items-center text-[11px] font-bold text-slate-300 pb-2 border-b border-slate-800">
                    <span>{col.replace('_', ' ')}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300">{colTasks.length}</span>
                  </div>
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      draggable={canWrite}
                      onDragStart={(e) => e.dataTransfer.setData('text/task-id', String(t.id))}
                      onClick={() => openTaskDetails(t)}
                      className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/60 cursor-pointer space-y-1.5"
                    >
                      <div className="text-xs font-semibold leading-snug">{t.title}</div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300">{t.storyPoints} pts · v{t.version}</span>
                        <span>{t.priority}</span>
                      </div>
                      {canWrite && (
                        <select
                          aria-label={`Move ${t.title}`}
                          value={t.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => moveTaskOptimistically(t, e.target.value)}
                          className="w-full mt-1 px-1.5 py-1 rounded bg-slate-900 border border-slate-800 text-[10px]"
                        >
                          {COLUMNS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {selectedTask && (
            <div className="bg-slate-900/90 border border-indigo-500/40 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-sm flex items-center gap-2"><MessageCircle className="w-4 h-4 text-indigo-400" /> Task Discussion & @Mentions: {selectedTask.title}</h4>
                <button onClick={() => setSelectedTask(null)} className="text-xs text-slate-400">Close</button>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-auto text-xs">
                {comments.map((c) => (
                  <div key={c.id} className="p-2 rounded-lg bg-slate-950 border border-slate-800">{c.body}</div>
                ))}
              </div>
              {canWrite && (
                <form onSubmit={postComment} className="flex gap-2">
                  <input required placeholder="Write comment (try @owner or @lead to notify)..." value={commentBody} onChange={(e) => setCommentBody(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
                  <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-500 text-white text-xs font-semibold">Comment</button>
                </form>
              )}
            </div>
          )}
        </>
      )}

      {subTab === 'projects' && (
        <div className="space-y-4">
          {canManage && (
            <form onSubmit={async (e) => {
              e.preventDefault();
              await apiClient.post(`/workspaces/${workspaceId}/projects`, { projectKey: newProjKey, name: newProjName, priority: 'HIGH' });
              setNewProjKey(''); setNewProjName(''); loadAll();
            }} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap gap-2">
              <input required placeholder="KEY (e.g. CORE)" value={newProjKey} onChange={(e) => setNewProjKey(e.target.value)} className="w-28 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs uppercase" />
              <input required placeholder="Project Name" value={newProjName} onChange={(e) => setNewProjName(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-500 text-white text-xs font-semibold">Create Project</button>
            </form>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.map((p) => (
              <div key={p.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="font-mono text-indigo-400 font-bold">{p.projectKey}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800">{p.status}</span>
                </div>
                <div className="text-sm font-semibold">{p.name}</div>
                <div className="text-slate-400">{p.description}</div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full" style={{ width: `${p.progressPercent}%` }} />
                </div>
                <div className="text-[11px] text-slate-400">Progress: {p.progressPercent}% · Priority: {p.priority}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'sprints' && (
        <div className="space-y-4">
          {canManage && projects[0] && (
            <form onSubmit={async (e) => {
              e.preventDefault();
              await apiClient.post(`/workspaces/${workspaceId}/sprints`, { projectId: projects[0].id, name: newSprintName, plannedPoints: 21 });
              setNewSprintName(''); loadAll();
            }} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex gap-2">
              <input required placeholder="Sprint Name (e.g. Sprint 25)" value={newSprintName} onChange={(e) => setNewSprintName(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-500 text-white text-xs font-semibold">Launch Sprint</button>
            </form>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            {sprints.map((s) => (
              <div key={s.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs space-y-2">
                <div className="flex justify-between font-semibold text-sm">
                  <span>{s.name}</span>
                  <span className="text-emerald-400 text-xs">{s.status}</span>
                </div>
                <div className="text-slate-400">{s.goal}</div>
                <div className="font-mono text-indigo-300">Planned: {s.plannedPoints} pts · Completed: {s.completedPoints} pts</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
