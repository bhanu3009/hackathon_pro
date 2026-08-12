// src/components/dashboard/MetricCard.jsx
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import clsx from 'clsx';

export default function MetricCard({
  title, value, subtitle, icon: Icon, iconColor, borderClass, glowClass,
  sparkData, trend, trendLabel, formatter,
}) {
  const sparkPoints = sparkData.map((v, i) => ({ v, i }));
  const isUp = trend > 0;
  const isFlat = trend === 0;

  const TrendIcon = isFlat ? Minus : isUp ? TrendingUp : TrendingDown;
  const trendColor = isFlat
    ? 'text-slate-400'
    : isUp
    ? 'text-emerald-400'
    : 'text-red-400';

  const sparkColor = borderClass.includes('blue')
    ? '#3b82f6'
    : borderClass.includes('green')
    ? '#10b981'
    : borderClass.includes('yellow')
    ? '#f59e0b'
    : '#8b5cf6';

  return (
    <div className={clsx('glass-card p-5 fade-in', borderClass, glowClass, 'flex flex-col gap-3 relative overflow-hidden')}>
      {/* Background glow blob */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-10"
        style={{ background: sparkColor }}
        aria-hidden="true"
      />

      {/* Header */}
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">
            {formatter ? formatter(value) : value}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        <div
          className={clsx('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', iconColor)}
          aria-hidden="true"
        >
          <Icon size={20} />
        </div>
      </div>

      {/* Sparkline */}
      <div className="h-12 relative z-10" aria-label={`Trend chart for ${title}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sparkPoints}>
            <Line
              type="monotone"
              dataKey="v"
              stroke={sparkColor}
              strokeWidth={2}
              dot={false}
              isAnimationActive={true}
              animationDuration={800}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Trend indicator */}
      <div className={clsx('flex items-center gap-1.5 text-xs font-medium relative z-10', trendColor)}>
        <TrendIcon size={13} />
        <span>{Math.abs(trend)}% {trendLabel}</span>
      </div>
    </div>
  );
}
