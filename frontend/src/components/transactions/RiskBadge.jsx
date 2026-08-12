// src/components/transactions/RiskBadge.jsx
import clsx from 'clsx';

export function getRiskClass(score) {
  if (score <= 30) return 'safe';
  if (score <= 70) return 'flagged';
  return 'blocked';
}

export function getRiskLabel(score) {
  if (score <= 30) return 'Safe';
  if (score <= 70) return 'Under Review';
  return 'Blocked';
}

export default function RiskBadge({ score }) {
  const level = getRiskClass(score);
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider',
        `risk-${level}`,
      )}
      aria-label={`Risk level: ${getRiskLabel(score)}`}
    >
      <span
        className={clsx(
          'w-1.5 h-1.5 rounded-full flex-shrink-0',
          level === 'safe' && 'bg-emerald-400',
          level === 'flagged' && 'bg-yellow-400 pulse-dot',
          level === 'blocked' && 'bg-red-400 pulse-dot',
        )}
        aria-hidden="true"
      />
      {getRiskLabel(score)}
    </span>
  );
}
