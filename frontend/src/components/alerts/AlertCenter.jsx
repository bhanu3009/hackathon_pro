// src/components/alerts/AlertCenter.jsx
import { AlertTriangle, Bell, ChevronRight, Clock, ShieldX, Link2, Activity } from 'lucide-react';
import clsx from 'clsx';

const ALERTS = [
  { id: 'ALT-001', type: 'fraud',    severity: 'critical', title: 'High-Value Transaction Blocked',    desc: 'TXN-100041: $47,320 wire transfer flagged — velocity anomaly + foreign IP', time: '2 min ago', icon: ShieldX,       color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20' },
  { id: 'ALT-002', type: 'phishing', severity: 'high',     title: 'Active Phishing Campaign Detected', desc: '14 employees attempted access to paypa1-secure.tk in the last 30 min',   time: '8 min ago', icon: Link2,         color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
  { id: 'ALT-003', type: 'fraud',    severity: 'high',     title: 'Card Testing Pattern Identified',  desc: 'USR-72841: 38 micro-transactions under $1 in 12 minutes — card testing',  time: '15 min ago', icon: Activity,     color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  { id: 'ALT-004', type: 'fraud',    severity: 'medium',   title: 'Account Takeover Attempt',         desc: 'USR-55209: 7 failed PIN attempts followed by a password reset request',   time: '23 min ago', icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  { id: 'ALT-005', type: 'phishing', severity: 'medium',   title: 'New Phishing Domain Registered',   desc: 'amaz0n-offers-prize.xyz registered 3 hours ago — flagged by threat intel', time: '41 min ago', icon: Link2,         color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/20' },
  { id: 'ALT-006', type: 'fraud',    severity: 'low',      title: 'Unusual Login Location',           desc: 'USR-38102: Login from Moscow, RU — user typically logs in from Chicago',   time: '1 hr ago',   icon: Bell,          color: 'text-slate-400',  bg: 'bg-slate-500/10 border-slate-500/20' },
  { id: 'ALT-007', type: 'fraud',    severity: 'low',      title: 'After-Hours Large Transfer',       desc: 'TXN-100038: $8,500 transfer initiated at 02:47 AM — flagged for review',  time: '2 hrs ago',  icon: Clock,         color: 'text-slate-400',  bg: 'bg-slate-500/10 border-slate-500/20' },
];

const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
const severityBadge = {
  critical: 'bg-red-500/20 text-red-300 border border-red-500/30',
  high:     'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  medium:   'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
  low:      'bg-slate-500/20 text-slate-300 border border-slate-500/30',
};

export default function AlertCenter() {
  return (
    <div className="space-y-4">
      {/* Summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Critical', count: 1, color: '#ef4444', bg: 'bg-red-500/10 border-red-500/20' },
          { label: 'High',     count: 2, color: '#f97316', bg: 'bg-orange-500/10 border-orange-500/20' },
          { label: 'Medium',   count: 2, color: '#f59e0b', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          { label: 'Low',      count: 2, color: '#64748b', bg: 'bg-slate-500/10 border-slate-500/20' },
        ].map(({ label, count, color, bg }) => (
          <div key={label} className={clsx('glass-card p-4 border', bg)}>
            <p className="text-2xl font-black" style={{ color }}>{count}</p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">{label} Priority</p>
          </div>
        ))}
      </div>

      {/* Alert list */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[rgba(59,130,246,0.1)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Active Alerts</h3>
          <span className="text-xs text-slate-500">Sorted by severity</span>
        </div>
        <ul role="list" aria-label="Security alerts" className="divide-y divide-[rgba(59,130,246,0.06)]">
          {[...ALERTS].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]).map((alert) => (
            <li
              key={alert.id}
              className="flex items-start gap-4 px-5 py-4 hover:bg-[rgba(59,130,246,0.04)] transition-colors cursor-pointer"
              tabIndex={0}
              role="listitem"
              aria-label={`Alert ${alert.id}: ${alert.title}`}
            >
              <div className={clsx('w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 mt-0.5', alert.bg)}>
                <alert.icon size={16} className={alert.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-white">{alert.title}</span>
                  <span className={clsx('text-[10px] font-bold uppercase px-2 py-0.5 rounded-full', severityBadge[alert.severity])}>
                    {alert.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{alert.desc}</p>
                <p className="text-[10px] text-slate-600 mt-1.5 font-mono">{alert.id} · {alert.time}</p>
              </div>
              <ChevronRight size={14} className="text-slate-600 flex-shrink-0 mt-2" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
