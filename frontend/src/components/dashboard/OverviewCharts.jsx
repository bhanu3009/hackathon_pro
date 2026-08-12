// src/components/dashboard/OverviewCharts.jsx
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from 'recharts';
import { hourlyRiskData, threatCategories } from '../../data/mockData';

const CustomTooltipBar = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-300 font-medium mb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400 capitalize">{p.dataKey}:</span>
          <span className="text-white font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const CustomTooltipPie = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs shadow-xl">
      <p className="font-medium text-white">{payload[0].name}</p>
      <p className="text-slate-400">{payload[0].value}% of threats</p>
    </div>
  );
};

export default function OverviewCharts() {
  // Sample 24h area data
  const areaData = hourlyRiskData.filter((_, i) => i % 2 === 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Area chart – transaction volume */}
      <div className="glass-card p-5 lg:col-span-2 card-border-blue">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Transaction Volume (24h)</h3>
            <p className="text-xs text-slate-500 mt-0.5">Hourly breakdown by risk classification</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-medium">
            {[['#10b981','Safe'],['#f59e0b','Flagged'],['#ef4444','Blocked']].map(([color, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                <span className="text-slate-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-52" aria-label="Transaction volume area chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                {[['safe','#10b981'],['flagged','#f59e0b'],['blocked','#ef4444']].map(([key, color]) => (
                  <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltipBar />} />
              <Area type="monotone" dataKey="safe"    stroke="#10b981" strokeWidth={1.5} fill="url(#grad-safe)"    />
              <Area type="monotone" dataKey="flagged" stroke="#f59e0b" strokeWidth={1.5} fill="url(#grad-flagged)" />
              <Area type="monotone" dataKey="blocked" stroke="#ef4444" strokeWidth={1.5} fill="url(#grad-blocked)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie chart – threat breakdown */}
      <div className="glass-card p-5 card-border-purple">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-white">Threat Categories</h3>
          <p className="text-xs text-slate-500 mt-0.5">Fraud type distribution</p>
        </div>
        <div className="h-40" aria-label="Threat category pie chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={threatCategories}
                cx="50%"
                cy="50%"
                innerRadius={42}
                outerRadius={68}
                paddingAngle={3}
                dataKey="value"
              >
                {threatCategories.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltipPie />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-1.5 mt-2">
          {threatCategories.map((cat) => (
            <div key={cat.name} className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                <span className="text-slate-400">{cat.name}</span>
              </div>
              <span className="font-semibold text-slate-300">{cat.value}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bar chart – risk score distribution */}
      <div className="glass-card p-5 lg:col-span-3 card-border-cyan">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Risk Score Distribution (Last 12h)</h3>
            <p className="text-xs text-slate-500 mt-0.5">Grouped by hour — safe / flagged / blocked volumes</p>
          </div>
        </div>
        <div className="h-40" aria-label="Risk score bar chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyRiskData.slice(12)} margin={{ top: 0, right: 5, left: -20, bottom: 0 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltipBar />} />
              <Bar dataKey="safe"    fill="#10b981" radius={[2,2,0,0]} maxBarSize={16} />
              <Bar dataKey="flagged" fill="#f59e0b" radius={[2,2,0,0]} maxBarSize={16} />
              <Bar dataKey="blocked" fill="#ef4444" radius={[2,2,0,0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
