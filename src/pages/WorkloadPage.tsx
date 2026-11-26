import { useState } from 'react';
import type { CampusState } from '../types';
import { getActiveDeadlines } from '../utils/campus';
import { PageHeader } from '../components/UiPrimitives';
import { WorkloadChart } from '../components/WorkloadChart';

interface WorkloadPageProps {
  state: CampusState;
}

const DEADLINE_TYPES = ['assignment', 'exam', 'quiz', 'lab', 'presentation'] as const;

export function WorkloadPage({ state }: WorkloadPageProps) {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const active = getActiveDeadlines(state.events);
  const maxCount = Math.max(1, active.length);

  return (
    <div>
      <PageHeader title="Workload" subtitle="See how busy the coming days are." />

      <div className="flex flex-wrap gap-1.5 mb-3.5">
        {([7, 14, 30] as const).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRangeDays(n)}
            className={`px-3 py-1.5 rounded-full border text-[0.9rem] font-medium whitespace-nowrap shrink-0 ${
              rangeDays === n ? 'btn-primary border-transparent' : ''
            }`}
            style={
              rangeDays === n
                ? undefined
                : { backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }
            }
          >
            {n} days
          </button>
        ))}
      </div>

      <div
        className="rounded-2xl p-4 border"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        <WorkloadChart events={state.events} daysCount={rangeDays} />
      </div>

      <div
        className="rounded-2xl p-4 border mt-3.5"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        <h2 className="font-display text-[1.15rem] font-bold mb-2.5">Open deadlines by type</h2>
        {DEADLINE_TYPES.map((type) => {
          const count = active.filter((e) => e.type === type).length;
          return (
            <div
              key={type}
              className="flex items-center gap-3 py-2.5 border-b last:border-b-0"
              style={{ borderColor: 'var(--bd)' }}
            >
              <span className="flex-1 capitalize">{type}</span>
              <div
                className="w-1/2 h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--s2)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(count / maxCount) * 100}%`,
                    backgroundColor: 'var(--ac)',
                  }}
                />
              </div>
              <strong className="tabular w-6 text-right">{count}</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}
