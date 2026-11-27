import type { DeadlineEvent } from '../types';
import { formatShortDate, futureIso } from '../utils/campus';

interface WorkloadChartProps {
  events: DeadlineEvent[];
  daysCount: number;
}

const PRIORITY_WEIGHT: Record<string, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function WorkloadChart({ events, daysCount }: WorkloadChartProps) {
  const days = Array.from({ length: daysCount }, (_, i) => {
    const d = futureIso(i);
    const matching = events.filter((e) => e.status !== 'done' && e.date === d);
    const score = matching.reduce((sum, e) => sum + (PRIORITY_WEIGHT[e.priority] || 1), 0);
    return { d, count: matching.length, score };
  });

  const maxScore = Math.max(4, ...days.map((x) => x.score));
  const W = 600;
  const H = 230;
  const L = 34;
  const R = 12;
  const T = 14;
  const B = 34;

  const getX = (i: number) => L + (i * (W - L - R)) / Math.max(1, daysCount - 1);
  const getY = (val: number) => H - B - (val / maxScore) * (H - B - T);

  const buildPath = (key: 'score' | 'count') =>
    days
      .map((item, i) => {
        const px = getX(i);
        const py = getY(item[key]);
        if (i === 0) return `M${px.toFixed(1)} ${py.toFixed(1)}`;
        const qx = getX(i - 1);
        const qy = getY(days[i - 1][key]);
        const midX = (px + qx) / 2;
        return ` C${midX.toFixed(1)} ${qy.toFixed(1)} ${midX.toFixed(1)} ${py.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join('');

  const step = daysCount > 14 ? Math.ceil(daysCount / 7) : 1;
  const scoreLine = buildPath('score');
  const countLine = buildPath('count');
  const areaPath = `${scoreLine} L${getX(daysCount - 1)} ${getY(0)} L${getX(0)} ${getY(0)}Z`;

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Workload graph for the next ${daysCount} days`}
        className="w-full h-auto"
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const val = (maxScore * i) / 4;
          const y = getY(val);
          return (
            <g key={i}>
              <line x1={L} x2={W - R} y1={y} y2={y} style={{ stroke: 'var(--bd)' }} />
              <text
                x={L - 6}
                y={y + 4}
                textAnchor="end"
                style={{ fill: 'var(--mu)', fontSize: '11px' }}
              >
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} style={{ fill: 'var(--ac)', fillOpacity: 0.1 }} />
        <path
          d={scoreLine}
          style={{ fill: 'none', stroke: 'var(--ac)', strokeWidth: 2.5, strokeLinejoin: 'round' }}
        />
        <path
          d={countLine}
          style={{
            fill: 'none',
            stroke: 'var(--wa)',
            strokeWidth: 2,
            strokeDasharray: '5 4',
          }}
        />

        {days.map((item, i) => (
          <circle
            key={item.d}
            cx={getX(i)}
            cy={getY(item.score)}
            r={4.5}
            style={{ fill: 'var(--ac)', stroke: 'var(--s1)', strokeWidth: 2 }}
          >
            <title>
              {formatShortDate(item.d)}: {item.count} due, load {item.score}
            </title>
          </circle>
        ))}

        {days.map((item, i) => {
          if (i % step !== 0) return null;
          const label = new Date(`${item.d}T12:00`).toLocaleDateString(
            undefined,
            daysCount <= 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' },
          );
          return (
            <text
              key={`lbl-${item.d}`}
              x={getX(i)}
              y={H - 12}
              textAnchor="middle"
              style={{ fill: 'var(--mu)', fontSize: '11px' }}
            >
              {label}
            </text>
          );
        })}
      </svg>
      <p className="text-[0.85rem] mt-1" style={{ color: 'var(--mu)' }}>
        <span style={{ color: 'var(--ac)' }}>●</span> Load score (high 3, medium 2, low 1)
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <span style={{ color: 'var(--wa)' }}>●</span> Deadlines due
      </p>
    </div>
  );
}
