import React, { useEffect, useState } from 'react';
import { MessageSquare, BookOpen, Calendar, Users, FileUp, Bell, CheckCheck } from 'lucide-react';
import { apiClient } from '../services/api';

export const StandupsChatView: React.FC<{ workspaceId: number; roleName: string }> = ({ workspaceId, roleName }) => {
  const [standups, setStandups] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [channel, setChannel] = useState('general');
  const [yesterday, setYesterday] = useState('');
  const [today, setToday] = useState('');
  const [blockers, setBlockers] = useState('None');
  const [helpFrom, setHelpFrom] = useState('');
  const [chatText, setChatText] = useState('');
  const canWrite = roleName !== 'VIEWER';

  const load = async () => {
    const [st, ms] = await Promise.all([
      apiClient.get(`/workspaces/${workspaceId}/standups`),
      apiClient.get(`/workspaces/${workspaceId}/messages`, { params: { channel } }),
    ]);
    setStandups(st.data?.data || []);
    setMessages(ms.data?.data || []);
  };

  useEffect(() => { load(); }, [workspaceId, channel]);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <h3 className="text-base font-bold">Async Daily Standups (4 Questions)</h3>
        {canWrite && (
          <form onSubmit={async (e) => {
            e.preventDefault();
            await apiClient.post(`/workspaces/${workspaceId}/standups`, {
              completedYesterday: yesterday, workingToday: today, blockers, needsHelpFrom: helpFrom,
            });
            setYesterday(''); setToday(''); setBlockers('None'); setHelpFrom('');
            load();
          }} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
            <input required placeholder="1. Completed yesterday?" value={yesterday} onChange={(e) => setYesterday(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700" />
            <input required placeholder="2. Working on today?" value={today} onChange={(e) => setToday(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700" />
            <input required placeholder="3. Blockers (write 'None' or describe blocker)?" value={blockers} onChange={(e) => setBlockers(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700" />
            <input placeholder="4. Need help from (@mention teammate)?" value={helpFrom} onChange={(e) => setHelpFrom(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700" />
            <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-500 text-white font-semibold">Submit Async Standup</button>
          </form>
        )}
        <div className="space-y-2">
          {standups.map((s) => (
            <div key={s.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{s.authorName} <span className="text-slate-400 font-normal">({s.authorEmail})</span></span>
                {s.hasBlocker && <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">BLOCKER</span>}
              </div>
              <div><strong>Yesterday:</strong> {s.completedYesterday}</div>
              <div><strong>Today:</strong> {s.workingToday}</div>
              <div className="text-amber-300"><strong>Blockers:</strong> {s.blockers}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold flex items-center gap-2"><MessageSquare className="w-4 h-4 text-indigo-400" /> Team Chat Channels</h3>
          <select value={channel} onChange={(e) => setChannel(e.target.value)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            <option value="general">#general</option>
            <option value="engineering">#engineering</option>
            <option value="standup-async">#standup-async</option>
          </select>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 h-80 overflow-auto space-y-2 text-xs">
          {messages.map((m) => (
            <div key={m.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <div className="font-semibold text-indigo-300">{m.senderName} <span className="text-slate-500 font-normal">({m.senderEmail})</span></div>
              <div className="mt-1">{m.body}</div>
            </div>
          ))}
        </div>
        {canWrite && (
          <form onSubmit={async (e) => {
            e.preventDefault();
            await apiClient.post(`/workspaces/${workspaceId}/messages`, { channelName: channel, body: chatText });
            setChatText('');
            load();
          }} className="flex gap-2">
            <input required placeholder={`Message #${channel} (supports @mentions)...`} value={chatText} onChange={(e) => setChatText(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-500 text-white text-xs font-semibold">Send</button>
          </form>
        )}
      </div>
    </div>
  );
};

export const AdrCalendarFilesMembersView: React.FC<{ workspaceId: number; roleName: string }> = ({ workspaceId, roleName }) => {
  const [decisions, setDecisions] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [adrCode, setAdrCode] = useState('ADR-002');
  const [adrTitle, setAdrTitle] = useState('');
  const [adrContext, setAdrContext] = useState('');
  const [adrSolution, setAdrSolution] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const canWrite = roleName !== 'VIEWER';
  const canInvite = ['SUPER_ADMIN', 'WORKSPACE_OWNER', 'PROJECT_MANAGER'].includes(roleName);

  const load = async () => {
    const [d, e, m, f, n] = await Promise.all([
      apiClient.get(`/workspaces/${workspaceId}/decisions`),
      apiClient.get(`/workspaces/${workspaceId}/calendar`),
      apiClient.get(`/workspaces/${workspaceId}/members`),
      apiClient.get(`/workspaces/${workspaceId}/files`),
      apiClient.get(`/workspaces/${workspaceId}/notifications`),
    ]);
    setDecisions(d.data?.data || []);
    setEvents(e.data?.data || []);
    setMembers(m.data?.data || []);
    setFiles(f.data?.data || []);
    setNotifs(n.data?.data || []);
  };

  useEffect(() => { load(); }, [workspaceId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    await apiClient.post(`/workspaces/${workspaceId}/files`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold flex items-center gap-2"><Bell className="w-4 h-4 text-amber-400" /> @Mentions & Workspace Notifications ({notifs.filter((n) => !n.readFlag).length} unread)</h3>
          <button onClick={async () => { await apiClient.post(`/workspaces/${workspaceId}/notifications/read-all`); load(); }}
            className="text-xs text-indigo-400 flex items-center gap-1"><CheckCheck className="w-3.5 h-3.5" /> Mark All Read</button>
        </div>
        <div className="space-y-1.5 max-h-36 overflow-auto text-xs">
          {notifs.map((n) => (
            <div key={n.id} className={`p-2 rounded-lg border ${n.readFlag ? 'bg-slate-950/40 border-slate-800 text-slate-400' : 'bg-indigo-500/10 border-indigo-500/40'}`}>
              <strong>{n.title}:</strong> {n.message}
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-2"><BookOpen className="w-4 h-4 text-indigo-400" /> Architecture Decision Log (ADR)</h3>
          {canWrite && (
            <form onSubmit={async (e) => {
              e.preventDefault();
              await apiClient.post(`/workspaces/${workspaceId}/decisions`, {
                adrCode, title: adrTitle, contextText: adrContext, selectedSolution: adrSolution, alternativesConsidered: 'Monolithic alternatives evaluated',
              });
              setAdrTitle(''); setAdrContext(''); setAdrSolution(''); load();
            }} className="space-y-2 text-xs">
              <div className="flex gap-2">
                <input required value={adrCode} onChange={(e) => setAdrCode(e.target.value)} className="w-24 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700" />
                <input required placeholder="Decision Title" value={adrTitle} onChange={(e) => setAdrTitle(e.target.value)} className="flex-1 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700" />
              </div>
              <input required placeholder="Context & Trade-offs" value={adrContext} onChange={(e) => setAdrContext(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700" />
              <input required placeholder="Selected Solution" value={adrSolution} onChange={(e) => setAdrSolution(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700" />
              <button type="submit" className="px-3 py-1.5 rounded-lg bg-indigo-500 text-white font-semibold">Publish ADR</button>
            </form>
          )}
          <div className="space-y-2 text-xs">
            {decisions.map((d) => (
              <div key={d.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="font-semibold text-indigo-300">{d.adrCode}: {d.title} (v{d.versionNumber})</div>
                <div className="text-slate-400 mt-1">{d.contextText}</div>
                <div className="text-emerald-300 mt-1">Solution: {d.selectedSolution}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /> Tenant Members ({members.length})</h3>
            {canInvite && (
              <form onSubmit={async (e) => {
                e.preventDefault();
                await apiClient.post(`/workspaces/${workspaceId}/invitations`, { email: inviteEmail, roleName: 'DEVELOPER' });
                setInviteEmail(''); load();
              }} className="flex gap-2 text-xs">
                <input type="email" required placeholder="Invite teammate email..." value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700" />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold">Invite</button>
              </form>
            )}
            <div className="space-y-1.5 text-xs">
              {members.map((m) => (
                <div key={m.memberId} className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex justify-between">
                  <span>{m.fullName} ({m.timezone})</span>
                  <span className="font-mono text-indigo-300">{m.roleName}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold flex items-center gap-2"><FileUp className="w-4 h-4 text-cyan-400" /> Validated Shared Files ({files.length})</h3>
              {canWrite && <input type="file" onChange={handleUpload} className="text-[11px]" />}
            </div>
            {files.map((f) => (
              <div key={f.id} className="p-2 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span>{f.originalFilename}</span>
                <span className="text-slate-400">{Math.round(f.sizeBytes / 1024)} KB</span>
              </div>
            ))}
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <h3 className="text-sm font-semibold flex items-center gap-2"><Calendar className="w-4 h-4 text-violet-400" /> Team Calendar (UTC)</h3>
            {events.map((ev) => (
              <div key={ev.id} className="p-2 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span>{ev.title}</span>
                <span className="font-mono text-slate-400">{String(ev.startsAtUtc).slice(0, 16)} UTC</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
