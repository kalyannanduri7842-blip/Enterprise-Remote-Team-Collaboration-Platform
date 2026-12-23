import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FolderKanban, CheckSquare, Users, Zap, MessageSquare, Clock } from 'lucide-react';
import { apiClient } from '../services/api';

export const WorkspaceOverviewAndAnalyticsView: React.FC<{ workspaceId: number; roleName: string }> = ({ workspaceId, roleName }) => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [activity, setActivity] = useState<any[]>([]);

  useEffect(() => {
    if (!workspaceId) return;
    apiClient.get(`/workspaces/${workspaceId}/analytics`).then((r) => setAnalytics(r.data?.data));
    apiClient.get(`/workspaces/${workspaceId}/activity`).then((r) => setActivity(r.data?.data || []));
  }, [workspaceId]);

  const k = analytics?.kpis || {};
  const cards = [
    { label: 'Projects', value: k.totalProjects ?? 0, icon: FolderKanban, color: 'text-indigo-400' },
    { label: 'Team Members', value: k.totalMembers ?? 0, icon: Users, color: 'text-emerald-400' },
    { label: 'Pending Tasks', value: k.pendingTasks ?? 0, icon: Clock, color: 'text-amber-400' },
    { label: 'Completed Tasks', value: k.completedTasks ?? 0, icon: CheckSquare, color: 'text-cyan-400' },
    { label: 'Active Sprints', value: k.activeSprints ?? 0, icon: Zap, color: 'text-violet-400' },
    { label: 'Standups Today', value: k.standupResponses ?? 0, icon: MessageSquare, color: 'text-rose-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-xl font-bold">Workspace Delivery & Productivity Analytics</h2>
          <p className="text-xs text-slate-400">Tenant Role: <span className="font-mono text-indigo-400">{roleName}</span> · Delivery throughput metrics (excluding raw activity surveillance)</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                <span>{c.label}</span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div className="text-2xl font-bold">{c.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Sprint Burndown Trajectory (Story Points)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.burndown || []}>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
                <Line type="monotone" dataKey="ideal" name="Ideal Remaining" stroke="#6366f1" strokeWidth={2} />
                <Line type="monotone" dataKey="remaining" name="Actual Remaining" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Kanban Column Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.workload || []}>
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
                <Bar dataKey="count" name="Tasks" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3">Real-Time Workspace Activity Feed</h3>
        <div className="space-y-2 max-h-56 overflow-auto">
          {activity.map((a) => (
            <div key={a.id} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs flex justify-between">
              <div>
                <span className="font-mono text-indigo-300 mr-2">[{a.activityType}]</span>
                <span>{a.summary}</span>
              </div>
              <span className="text-slate-500">{a.actorEmail}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
