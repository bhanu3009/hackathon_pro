// src/components/layout/Header.jsx
import { Bell, Search, RefreshCw, Download, Moon } from 'lucide-react';
import { useState } from 'react';

const viewTitles = {
  overview:     { title: 'Security Overview',       subtitle: 'Real-time fraud detection & threat intelligence' },
  transactions: { title: 'Live Transaction Monitor', subtitle: 'Streaming ML-scored banking transactions' },
  scanner:      { title: 'Anti-Phishing URL Scanner', subtitle: 'Deep-analysis link verification engine' },
  alerts:       { title: 'Alert Center',             subtitle: 'Active threat notifications & escalations' },
  settings:     { title: 'System Settings',          subtitle: 'ML model, notifications, and database configuration' },
};

export default function Header({ activeView, onRefresh }) {
  const [searching, setSearching] = useState(false);
  const { title, subtitle } = viewTitles[activeView] || viewTitles.overview;
  const now = new Date().toLocaleString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-[rgba(59,130,246,0.1)] bg-[rgba(10,15,30,0.9)] backdrop-blur-md sticky top-0 z-10">
      {/* Left: Title */}
      <div>
        <h1 className="text-lg font-bold text-white leading-tight">{title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className={`flex items-center gap-2 transition-all duration-300 ${searching ? 'w-52' : 'w-8'} overflow-hidden`}>
          {searching && (
            <input
              autoFocus
              onBlur={() => setSearching(false)}
              type="text"
              placeholder="Search transactions..."
              aria-label="Search transactions"
              className="flex-1 bg-[#0d1530] border border-[rgba(59,130,246,0.25)] rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-blue-500 transition-colors"
            />
          )}
          <button
            onClick={() => setSearching(!searching)}
            aria-label="Toggle search"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-[rgba(59,130,246,0.1)] hover:text-blue-400 transition-all flex-shrink-0"
          >
            <Search size={15} />
          </button>
        </div>

        {/* Refresh */}
        <button
          onClick={onRefresh}
          aria-label="Refresh data"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-[rgba(59,130,246,0.1)] hover:text-blue-400 transition-all"
        >
          <RefreshCw size={15} />
        </button>

        {/* Export */}
        <button
          aria-label="Export report"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[rgba(59,130,246,0.25)] text-xs text-slate-400 hover:bg-[rgba(59,130,246,0.1)] hover:text-blue-400 hover:border-blue-500/50 transition-all"
        >
          <Download size={13} />
          Export
        </button>

        {/* Notifications */}
        <button
          aria-label="Notifications (7 unread)"
          className="relative w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-[rgba(239,68,68,0.1)] hover:text-red-400 transition-all"
        >
          <Bell size={15} />
          <span className="notif-dot" aria-hidden="true" />
        </button>

        {/* Divider + time */}
        <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[rgba(59,130,246,0.1)]">
          <div className="text-right">
            <p className="text-[10px] text-slate-500 leading-tight">Last updated</p>
            <p className="text-[10px] text-blue-400 font-medium">{now}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
