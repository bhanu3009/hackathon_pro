// src/components/transactions/TransactionDetailPanel.jsx
import { X, MapPin, Smartphone, Globe, CreditCard, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import clsx from 'clsx';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';

function ScoreBar({ label, value, color }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-semibold" style={{ color }}>{value}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

export default function TransactionDetailPanel({ txn, onClose }) {
  if (!txn) return null;

  const radarData = [
    { metric: 'Velocity',  value: txn.mlFeatures.velocityScore },
    { metric: 'Location',  value: txn.mlFeatures.locationScore },
    { metric: 'Behavior',  value: txn.mlFeatures.behaviorScore },
    { metric: 'Device',    value: txn.mlFeatures.deviceScore },
    { metric: 'Amount',    value: txn.mlFeatures.amountScore },
  ];

  const isBlocked = txn.riskLevel === 'blocked';
  const isFlagged = txn.riskLevel === 'flagged';

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
        onClick={onClose}
        aria-label="Close detail panel"
        role="button"
        tabIndex={-1}
      />

      {/* Panel */}
      <aside
        className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0d1530] border-l border-[rgba(59,130,246,0.15)] z-40 slide-in-right overflow-y-auto"
        aria-label="Transaction detail panel"
        role="complementary"
      >
        {/* Panel header */}
        <div className={clsx(
          'sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-[rgba(59,130,246,0.1)]',
          isBlocked ? 'bg-red-950/80' : isFlagged ? 'bg-yellow-950/50' : 'bg-[#0d1530]',
          'backdrop-blur-md',
        )}>
          <div>
            <p className="text-xs text-slate-400 font-medium">Transaction ID</p>
            <p className="font-mono font-bold text-white text-sm">{txn.id}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-all"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Risk verdict banner */}
          <div className={clsx(
            'rounded-xl p-4 flex items-center gap-3',
            isBlocked ? 'bg-red-500/10 border border-red-500/25' :
            isFlagged ? 'bg-yellow-500/10 border border-yellow-500/25' :
            'bg-emerald-500/10 border border-emerald-500/25',
          )}>
            {isBlocked
              ? <AlertCircle size={22} className="text-red-400 flex-shrink-0" />
              : isFlagged
              ? <AlertCircle size={22} className="text-yellow-400 flex-shrink-0" />
              : <CheckCircle size={22} className="text-emerald-400 flex-shrink-0" />
            }
            <div>
              <p className={clsx(
                'font-bold text-sm',
                isBlocked ? 'text-red-300' : isFlagged ? 'text-yellow-300' : 'text-emerald-300',
              )}>
                {isBlocked ? 'Transaction Blocked — Fraud Suspected' :
                 isFlagged ? 'Flagged for Manual Review' :
                 'Transaction Approved — Low Risk'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                ML Risk Score: <strong className="text-white">{txn.riskScore}/100</strong>
              </p>
            </div>
          </div>

          {/* Transaction details */}
          <div className="glass-card p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Transaction Details</h3>
            {[
              { icon: CreditCard, label: 'Amount',   value: `$${txn.amount.toLocaleString()} ${txn.currency}` },
              { icon: Globe,      label: 'Merchant',  value: txn.merchant },
              { icon: MapPin,     label: 'Location',  value: txn.location },
              { icon: Smartphone, label: 'Channel',   value: txn.channel },
              { icon: Globe,      label: 'IP Address', value: txn.ipAddress },
              { icon: Clock,      label: 'Time',       value: txn.time },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 text-sm">
                <Icon size={13} className="text-slate-500 flex-shrink-0" />
                <span className="text-slate-400 w-24 text-xs">{label}</span>
                <span className="text-slate-200 font-medium text-xs ml-auto text-right">{value}</span>
              </div>
            ))}
          </div>

          {/* ML Feature scores */}
          <div className="glass-card p-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">ML Feature Scores</h3>
            <div className="h-40 mb-3" aria-label="Risk factor radar chart">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(148,163,184,0.1)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 9, fill: '#64748b' }} />
                  <Radar
                    name="Risk"
                    dataKey="value"
                    stroke={isBlocked ? '#ef4444' : isFlagged ? '#f59e0b' : '#10b981'}
                    fill={isBlocked ? '#ef4444' : isFlagged ? '#f59e0b' : '#10b981'}
                    fillOpacity={0.2}
                    strokeWidth={1.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {[
                { label: 'Velocity Anomaly',    value: txn.mlFeatures.velocityScore,  color: '#3b82f6' },
                { label: 'Location Risk',       value: txn.mlFeatures.locationScore,  color: '#8b5cf6' },
                { label: 'Behavioral Deviation',value: txn.mlFeatures.behaviorScore,  color: '#f59e0b' },
                { label: 'Device Trust Score',  value: txn.mlFeatures.deviceScore,    color: '#06b6d4' },
                { label: 'Amount Deviation',    value: txn.mlFeatures.amountScore,    color: '#ef4444' },
              ].map((item) => (
                <ScoreBar key={item.label} {...item} />
              ))}
            </div>
          </div>

          {/* Triggered flags */}
          {txn.flags?.length > 0 && (
            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Triggered Rules ({txn.flags.length})
              </h3>
              <ul className="space-y-2" aria-label="Triggered fraud rules">
                {txn.flags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs">
                    <AlertCircle size={12} className="text-red-400 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-300">{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pb-2">
            {isBlocked || isFlagged ? (
              <>
                <button className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors">
                  Approve & Whitelist
                </button>
                <button className="flex-1 py-2.5 rounded-lg bg-red-600/80 hover:bg-red-500 text-white text-xs font-semibold transition-colors">
                  Confirm Block
                </button>
              </>
            ) : (
              <button className="flex-1 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold transition-colors">
                Flag for Review
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
