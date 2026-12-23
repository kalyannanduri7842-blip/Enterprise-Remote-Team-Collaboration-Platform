import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, ArrowRight, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { apiClient } from '../services/api';
import { setAuth } from '../store/authSlice';

const DEMO_USERS = [
  { role: 'SUPER_ADMIN', label: 'Super Admin', email: 'superadmin@worksync.demo', desc: 'Organizations, platform audits & both workspaces' },
  { role: 'WORKSPACE_OWNER', label: 'Workspace Owner', email: 'owner@worksync.demo', desc: 'Owner (NovaCloud) + Viewer (Apex FinTech) — test switcher!' },
  { role: 'PROJECT_MANAGER', label: 'Project Manager', email: 'pm@worksync.demo', desc: 'Projects, Agile Sprints & Burndown / Velocity analytics' },
  { role: 'TEAM_LEAD', label: 'Team Lead', email: 'lead@worksync.demo', desc: 'Consolidated Standup Review & Team Task Delivery' },
  { role: 'DEVELOPER', label: 'Developer', email: 'dev@worksync.demo', desc: 'Kanban Board, Async Standups, Chat & ADR Logs (NovaCloud only)' },
  { role: 'VIEWER', label: 'Viewer (Read-Only)', email: 'viewer@worksync.demo', desc: 'Read-only tenant observer (mutations blocked by RBAC)' },
];

export const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('owner@worksync.demo');
  const [password, setPassword] = useState('WorkSync@1234');
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email, password } : { fullName, email, password, organizationName, workspaceName };
      const res = await apiClient.post(endpoint, payload);
      const data = res.data?.data;
      if (data?.accessToken) {
        dispatch(setAuth({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user }));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/35 via-slate-950 to-slate-950">
      <div className="w-full max-w-5xl grid md:grid-cols-5 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">WORKSYNC</h1>
              <p className="text-xs text-slate-400">Multi-Tenant Async Collaboration SaaS</p>
            </div>
          </div>

          <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 mb-2">Quick Role Switcher (WorkSync@1234)</div>
          <div className="space-y-2 max-h-[380px] overflow-auto pr-1">
            {DEMO_USERS.map((u) => (
              <button
                key={u.role}
                type="button"
                onClick={() => { setMode('login'); setEmail(u.email); setPassword('WorkSync@1234'); setError(''); }}
                className={`w-full text-left p-2.5 rounded-xl border transition ${
                  email === u.email ? 'bg-indigo-500/15 border-indigo-500/60' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold">{u.label}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300">{u.role}</span>
                </div>
                <div className="text-[11px] text-slate-400">{u.email}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{u.desc}</div>
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col justify-center">
          <div className="flex gap-2 mb-6 border-b border-slate-800 pb-3">
            <button onClick={() => setMode('login')} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${mode === 'login' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>
              Sign In
            </button>
            <button onClick={() => setMode('register')} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${mode === 'register' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>
              Register New Organization
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <>
                <input required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                <div className="grid sm:grid-cols-2 gap-3">
                  <input placeholder="Organization Name" value={organizationName} onChange={(e) => setOrganizationName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <input placeholder="Initial Workspace Name" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs text-slate-400 mb-1">Work Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Password</label>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm flex items-center justify-center gap-2">
              {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {loading ? 'Processing...' : mode === 'login' ? 'Enter Workspace' : 'Provision Isolated Tenant'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};
