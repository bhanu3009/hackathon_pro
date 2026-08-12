// src/components/dashboard/Overview.jsx
import { Activity, Shield, AlertTriangle, Cpu } from 'lucide-react';
import MetricCard from './MetricCard';
import OverviewCharts from './OverviewCharts';
import { sparklineData, systemHealth } from '../../data/mockData';

const metrics = [
  {
    title: 'Transactions Analyzed',
    value: 21400,
    subtitle: 'Today so far',
    icon: Activity,
    iconColor: 'bg-blue-500/20 text-blue-400',
    borderClass: 'card-border-blue',
    glowClass: 'glow-blue',
    sparkData: sparklineData.transactions,
    trend: 13,
    trendLabel: 'vs yesterday',
    formatter: (v) => v.toLocaleString(),
  },
  {
    title: 'Threats Blocked (24h)',
    value: 89,
    subtitle: 'Fraud transactions stopped',
    icon: Shield,
    iconColor: 'bg-emerald-500/20 text-emerald-400',
    borderClass: 'card-border-green',
    glowClass: 'glow-green',
    sparkData: sparklineData.threats,
    trend: 21,
    trendLabel: 'vs yesterday',
  },
  {
    title: 'Active Phishing Alerts',
    value: 14,
    subtitle: 'Pending investigation',
    icon: AlertTriangle,
    iconColor: 'bg-yellow-500/20 text-yellow-400',
    borderClass: 'card-border-yellow',
    glowClass: '',
    sparkData: sparklineData.phishing,
    trend: -12,
    trendLabel: 'vs last hour',
  },
  {
    title: 'System Health',
    value: '99.98%',
    subtitle: 'Uptime this month',
    icon: Cpu,
    iconColor: 'bg-purple-500/20 text-purple-400',
    borderClass: 'card-border-purple',
    glowClass: 'glow-purple',
    sparkData: sparklineData.health,
    trend: 0,
    trendLabel: 'no change',
  },
];

export default function Overview() {
  return (
    <div className="space-y-6">
      {/* Metric cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <MetricCard key={m.title} {...m} />
        ))}
      </section>

      {/* Charts */}
      <section aria-label="Analytics charts">
        <OverviewCharts />
      </section>

      {/* System status row */}
      <section aria-label="System status" className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'ML Model Accuracy', value: `${systemHealth.mlModelAccuracy}%`, bar: systemHealth.mlModelAccuracy, color: '#10b981' },
          { label: 'API Latency',        value: `${systemHealth.apiLatency}ms`,     bar: 100 - systemHealth.apiLatency, color: '#3b82f6' },
          { label: 'Active Workers',     value: `${systemHealth.activeWorkers}/10`, bar: systemHealth.activeWorkers * 10, color: '#8b5cf6' },
          { label: 'Queue Depth',        value: systemHealth.queueDepth,            bar: Math.min(100, systemHealth.queueDepth / 5), color: '#f59e0b' },
        ].map(({ label, value, bar, color }) => (
          <div key={label} className="glass-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">{label}</span>
              <span className="text-xs font-bold text-white">{value}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${bar}%`, background: color }} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
