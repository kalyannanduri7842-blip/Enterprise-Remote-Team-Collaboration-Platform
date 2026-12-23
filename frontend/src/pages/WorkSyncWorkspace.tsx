import React, { useState } from 'react';
import { Layers, LayoutDashboard, Columns3, MessageSquare, BookOpen, LogOut, Sun, Moon, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { apiClient } from '../services/api';
import { addWorkspace, logout, switchWorkspace, toggleDarkMode } from '../store/authSlice';
import { WorkspaceOverviewAndAnalyticsView } from '../components/WorkspaceOverviewAndAnalyticsView';
import { KanbanProjectsSprintsView } from '../components/KanbanProjectsSprintsView';
import { StandupsChatView, AdrCalendarFilesMembersView } from '../components/StandupsChatAdrFilesCalendarView';

export const WorkSyncWorkspace: React.FC = () => {
  const dispatch = useDispatch();
  const { user, activeWorkspaceId, darkMode } = useSelector((s: any) => s.auth);
  const workspaces: any[] = user?.workspaces || [];
  const activeWs = workspaces.find((w) => w.workspaceId === activeWorkspaceId) || workspaces[0];
  const roleName = activeWs?.roleName || 'VIEWER';

  const [tab, setTab] = useState<'overview' | 'kanban' | 'collab' | 'adr'>('kanban');

  const createNewWorkspace = async () => {
    const name = window.prompt('Enter new tenant workspace name:', 'Cloud Ops Team');
    if (!name) return;
    const res = await apiClient.post('/workspaces', { name, brandColor: '#06b6d4', subscriptionPlan: 'ENTERPRISE' });
    if (res.data?.data) dispatch(addWorkspace(res.data.data));
  };

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      <aside className="w-64 shrink-0 bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col justify-between p-4">
        <div className="space-y-5">
          <div className="flex items-center gap-2.5 px-1">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight">WORKSYNC</div>
              <div className="text-[10px] font-mono text-indigo-400">{roleName}</div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 px-1">
              <span>Tenant Workspace</span>
              <button onClick={createNewWorkspace} title="Create New Workspace" className="text-indigo-400 hover:text-indigo-300">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <select
              value={activeWs?.workspaceId || ''}
              onChange={(e) => dispatch(switchWorkspace(Number(e.target.value)))}
              className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-medium"
            >
              {workspaces.map((w) => (
                <option key={w.workspaceId} value={w.workspaceId}>
                  {w.workspaceName} ({w.roleName})
                </option>
              ))}
            </select>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'overview', label: 'Analytics & Feed', icon: LayoutDashboard },
              { id: 'kanban', label: 'Projects, Sprints & Kanban', icon: Columns3 },
              { id: 'collab', label: 'Standups & Team Chat', icon: MessageSquare },
              { id: 'adr', label: 'ADR Log, Files & Team', icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as any)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                    tab === item.id ? 'bg-indigo-500 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-800">
          <div className="px-1 text-[11px] text-slate-400 truncate">{user?.email} ({user?.timezone})</div>
          <div className="flex gap-2">
            <button onClick={() => dispatch(toggleDarkMode())} className="flex-1 px-3 py-2 rounded-xl bg-slate-800 text-xs flex items-center justify-center gap-1.5">
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Light' : 'Dark'}
            </button>
            <button onClick={() => dispatch(logout())} className="flex-1 px-3 py-2 rounded-xl bg-rose-500/15 text-rose-300 text-xs flex items-center justify-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-auto">
        {!activeWs ? (
          <div className="text-sm text-slate-400">No active workspace assigned. Create a workspace to start collaborating.</div>
        ) : (
          <>
            {tab === 'overview' && <WorkspaceOverviewAndAnalyticsView workspaceId={activeWs.workspaceId} roleName={roleName} />}
            {tab === 'kanban' && <KanbanProjectsSprintsView workspaceId={activeWs.workspaceId} roleName={roleName} />}
            {tab === 'collab' && <StandupsChatView workspaceId={activeWs.workspaceId} roleName={roleName} />}
            {tab === 'adr' && <AdrCalendarFilesMembersView workspaceId={activeWs.workspaceId} roleName={roleName} />}
          </>
        )}
      </main>
    </div>
  );
};
