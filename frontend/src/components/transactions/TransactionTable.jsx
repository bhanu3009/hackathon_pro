// src/components/transactions/TransactionTable.jsx
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Filter, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import clsx from 'clsx';
import RiskBadge from './RiskBadge';
import TransactionDetailPanel from './TransactionDetailPanel';
import { initialTransactions, generateNewTransaction } from '../../data/mockData';

const COLUMNS = [
  { key: 'time',      label: 'Time',        sortable: true  },
  { key: 'id',        label: 'Txn ID',      sortable: false },
  { key: 'userId',    label: 'User ID',      sortable: false },
  { key: 'amount',    label: 'Amount (USD)', sortable: true  },
  { key: 'merchant',  label: 'Merchant',     sortable: false },
  { key: 'location',  label: 'Location',     sortable: false },
  { key: 'riskScore', label: 'Risk Score',   sortable: true  },
  { key: 'status',    label: 'Status',       sortable: false },
];

function SortIcon({ col, sortKey, sortDir }) {
  if (col !== sortKey) return <ChevronsUpDown size={10} className="text-slate-600" />;
  return sortDir === 'asc'
    ? <ChevronUp size={10} className="text-blue-400" />
    : <ChevronDown size={10} className="text-blue-400" />;
}

export default function TransactionTable() {
  const [transactions, setTransactions]   = useState(initialTransactions);
  const [selected, setSelected]           = useState(null);
  const [sortKey, setSortKey]             = useState('riskScore');
  const [sortDir, setSortDir]             = useState('desc');
  const [filter, setFilter]               = useState('all');
  const [isLive, setIsLive]               = useState(true);
  const [newRowId, setNewRowId]           = useState(null);

  // Live simulation: add a new transaction every ~4 seconds
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      const newTxn = generateNewTransaction();
      setNewRowId(newTxn.id);
      setTransactions((prev) => [newTxn, ...prev.slice(0, 49)]);
      setTimeout(() => setNewRowId(null), 1500);
    }, 4000);
    return () => clearInterval(interval);
  }, [isLive]);

  const handleSort = (key) => {
    if (!COLUMNS.find((c) => c.key === key)?.sortable) return;
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const filtered = transactions.filter(
    (t) => filter === 'all' || t.riskLevel === filter,
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av;
    return sortDir === 'asc'
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av));
  });

  const counts = {
    all:     transactions.length,
    safe:    transactions.filter((t) => t.riskLevel === 'safe').length,
    flagged: transactions.filter((t) => t.riskLevel === 'flagged').length,
    blocked: transactions.filter((t) => t.riskLevel === 'blocked').length,
  };

  return (
    <>
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Filter tabs */}
          <div className="flex items-center gap-1 bg-[#0d1530] rounded-lg p-1 border border-[rgba(59,130,246,0.1)]" role="tablist" aria-label="Filter transactions by risk">
            {[
              { key: 'all',     label: 'All',         color: 'text-slate-300' },
              { key: 'safe',    label: 'Safe',         color: 'text-emerald-400' },
              { key: 'flagged', label: 'Under Review', color: 'text-yellow-400' },
              { key: 'blocked', label: 'Blocked',      color: 'text-red-400' },
            ].map(({ key, label, color }) => (
              <button
                key={key}
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={clsx(
                  'px-3 py-1.5 rounded-md text-xs font-medium transition-all gap-1.5 flex items-center',
                  filter === key
                    ? 'bg-[rgba(59,130,246,0.2)] text-blue-300 shadow'
                    : `text-slate-500 hover:text-slate-300`,
                )}
              >
                <span>{label}</span>
                <span className={clsx(
                  'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                  filter === key ? 'bg-blue-500/30 text-blue-300' : 'bg-slate-700/60 text-slate-500',
                )}>
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>

          {/* Live toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLive((v) => !v)}
              aria-pressed={isLive}
              aria-label={isLive ? 'Pause live feed' : 'Resume live feed'}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                isLive
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-600/40 bg-slate-700/30 text-slate-400',
              )}
            >
              <span className={clsx('w-1.5 h-1.5 rounded-full', isLive && 'bg-emerald-400 pulse-dot', !isLive && 'bg-slate-500')} />
              {isLive ? 'Live' : 'Paused'}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs" role="grid" aria-label="Live transactions table">
              <thead>
                <tr className="border-b border-[rgba(59,130,246,0.1)]">
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      onClick={() => handleSort(col.key)}
                      className={clsx(
                        'px-4 py-3 text-left font-semibold text-slate-400 uppercase tracking-wider select-none',
                        col.sortable && 'cursor-pointer hover:text-slate-200',
                      )}
                      aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    >
                      <div className="flex items-center gap-1.5">
                        {col.label}
                        {col.sortable && <SortIcon col={col.key} sortKey={sortKey} sortDir={sortDir} />}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((txn) => {
                  const isNew = txn.id === newRowId;
                  return (
                    <tr
                      key={txn.id}
                      onClick={() => setSelected(txn)}
                      role="row"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setSelected(txn)}
                      aria-label={`Transaction ${txn.id}, risk: ${txn.riskLevel}`}
                      className={clsx(
                        'table-row-hover border-b border-[rgba(59,130,246,0.06)] transition-all',
                        isNew && 'fade-in bg-blue-500/5',
                        txn.riskLevel === 'blocked' && 'bg-red-500/[0.03]',
                        txn.riskLevel === 'flagged' && 'bg-yellow-500/[0.02]',
                      )}
                    >
                      <td className="px-4 py-3 font-mono text-slate-400">{txn.time}</td>
                      <td className="px-4 py-3 font-mono text-blue-400 font-medium">{txn.id}</td>
                      <td className="px-4 py-3 text-slate-300">{txn.userId}</td>
                      <td className="px-4 py-3 font-semibold text-white">
                        ${txn.amount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{txn.merchant}</td>
                      <td className="px-4 py-3 text-slate-400">{txn.location}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${txn.riskScore}%`,
                                background: txn.riskLevel === 'blocked' ? '#ef4444'
                                  : txn.riskLevel === 'flagged' ? '#f59e0b'
                                  : '#10b981',
                              }}
                            />
                          </div>
                          <span className={clsx(
                            'font-bold',
                            txn.riskLevel === 'blocked' ? 'text-red-400' :
                            txn.riskLevel === 'flagged' ? 'text-yellow-400' :
                            'text-emerald-400',
                          )}>
                            {txn.riskScore}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <RiskBadge score={txn.riskScore} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div className="px-4 py-3 border-t border-[rgba(59,130,246,0.06)] flex items-center justify-between text-[11px] text-slate-500">
            <span>Showing {sorted.length} of {transactions.length} transactions</span>
            <span>Click any row for ML analysis →</span>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <TransactionDetailPanel txn={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
