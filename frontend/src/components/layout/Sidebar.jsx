// src/components/layout/Sidebar.jsx
import { useState } from 'react';
import {
  ShieldCheck, Activity, Link2, Settings, ChevronLeft, ChevronRight,
  Bell, TrendingUp, AlertTriangle, Zap,
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { id: 'overview',      label: 'Overview',           icon: TrendingUp,   badge: null },
  { id: 'transactions',  label: 'Live Transactions',  icon: Activity,     badge: '3' },
  { id: 'scanner',       label: 'URL Scanner',        icon: Link2,        badge: null },
  { id: 'alerts',        label: 'Alert Center',       icon: AlertTriangle, badge: '7' },
  { id: 'settings',      label: 'System Settings',    icon: Settings,     badge: null },
];

export default function Sidebar({ activeView, setActiveView }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={clsx(
        'relative flex flex-col h-screen transition-all duration-300 ease-in-out z-20',
        'border-r border-[rgba(59,130,246,0.12)]',
        'bg-gradient-to-b from-[#0d1530] to-[#0a0f1e]',
        collapsed ? 'w-[68px]' : 'w-[240px]',
      )}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className={clsx(
        'flex items-center gap-3 px-4 py-5 border-b border-[rgba(59,130,246,0.1)]',
        collapsed && 'justify-center px-2',
      )}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <span className="pulse-dot absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0d1530]" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-white leading-tight">FraudGuard</p>
            <p className="text-[10px] text-blue-400 font-medium tracking-wider uppercase">Enterprise</p>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            aria-label={label}
            aria-current={activeView === id ? 'page' : undefined}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative text-left',
              activeView === id
                ? 'nav-item-active'
                : 'nav-item text-slate-400 hover:text-slate-200',
              collapsed && 'justify-center px-2',
            )}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="flex-1">{label}</span>}
            {!collapsed && badge && (
              <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500/90 text-white min-w-[18px] text-center leading-none py-1">
                {badge}
              </span>
            )}
            {collapsed && badge && (
              <span className="notif-dot" />
            )}
          </button>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="p-3 border-t border-[rgba(59,130,246,0.1)] space-y-3">
        {!collapsed && (
          <div className="glass-card p-3 glow-blue">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">System Live</span>
            </div>
            <div className="text-[11px] text-slate-400">ML Model v3.2.1</div>
            <div className="text-[11px] text-slate-400">Accuracy: <span className="text-emerald-400 font-medium">97.3%</span></div>
          </div>
        )}
        <div className={clsx('flex items-center gap-2', collapsed && 'justify-center')}>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0">
            A
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">Admin User</p>
              <p className="text-[10px] text-slate-500 truncate">Security Analyst</p>
            </div>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#1e3a5f] border border-[rgba(59,130,246,0.3)] flex items-center justify-center text-blue-400 hover:bg-blue-600 hover:text-white transition-colors shadow-lg z-30"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
