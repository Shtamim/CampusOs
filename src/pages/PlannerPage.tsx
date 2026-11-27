import type { CampusState } from '../types';
import {
  formatShortDate,
  futureIso,
  getCourseCode,
  getCourseColor,
  getCourseOptions,
  getStudiedMinutes,
} from '../utils/campus';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface PlannerPageProps {
  state: CampusState;
  timerSeconds: number;
  timerLength: number;
  timerRunning: boolean;
  studyCourseId: string;
  onChangeCourse: (courseId: string) => void;
  onSetDuration: (minutes: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
}

export function PlannerPage({
  state,
  timerSeconds,
  timerLength,
  timerRunning,
  studyCourseId,
  onChangeCourse,
  onSetDuration,
  onToggleRun,
  onReset,
}: PlannerPageProps) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = futureIso(i - 6);
    const m = state.sessions.filter((s) => s.date === d).reduce((sum, s) => sum + s.min, 0);
    return { d, m };
  });
  const maxMinutes = Math.max(30, ...days.map((x) => x.m));
  const progressPct = ((1 - timerSeconds / timerLength) * 100).toFixed(2);
  const minsStr = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secsStr = String(timerSeconds % 60).padStart(2, '0');

  return (
    <div>
      <PageHeader title="Study planner" subtitle="Focus timer and weekly study stats." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-3">Focus timer</h2>

          <div className="flex justify-center gap-1.5 mb-3">
            {[25, 50, 5].map((mins) => {
              const active = timerLength === mins * 60;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onSetDuration(mins)}
                  className={`px-3 py-1.5 rounded-full border text-[0.9rem] font-medium whitespace-nowrap ${
                    active ? 'btn-primary border-transparent' : ''
                  }`}
                  style={
                    active ? undefined : { backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }
                  }
                >
                  {mins} min
                </button>
              );
            })}
          </div>

          <div
            className="focus-ring mx-auto my-2"
            style={{ '--p': progressPct } as React.CSSProperties}
          >
            <div className="focus-ring-inner">
              {minsStr}:{secsStr}
            </div>
          </div>

          <div className="flex justify-center gap-2.5 mt-3">
            <button
              type="button"
              onClick={onToggleRun}
              className="btn-primary px-4 py-2 rounded-[10px] font-semibold"
            >
              {timerRunning ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="px-4 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              Reset
            </button>
          </div>

          <label
            htmlFor="study-course"
            className="block text-[0.82rem] mt-4 mb-1"
            style={{ color: 'var(--mu)' }}
          >
            Studying
          </label>
          <select
            id="study-course"
            value={studyCourseId}
            onChange={(e) => onChangeCourse(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          >
            {getCourseOptions(state.courses).map(([val, label]) => (
              <option key={val || 'general'} value={val}>
                {label}
              </option>
            ))}
          </select>
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold flex items-center justify-between mb-3">
            <span>Last 7 days</span>
            <span className="text-[0.85rem] font-normal tabular" style={{ color: 'var(--mu)' }}>
              {(getStudiedMinutes(state.sessions, 7) / 60).toFixed(1)}h total
            </span>
          </h2>

          <div className="flex items-end gap-2 h-[110px]">
            {days.map((day) => (
              <div
                key={day.d}
                className="flex-1 text-center text-[0.75rem] tabular"
                style={{ color: 'var(--mu)' }}
              >
                <div
                  className="rounded-t-[6px] rounded-b-[2px] mb-1 opacity-85 mx-auto"
                  style={{
                    height: `${Math.max(4, (day.m / maxMinutes) * 80)}px`,
                    backgroundColor: 'var(--ac)',
                  }}
                />
                {day.m}m
              </div>
            ))}
          </div>

          <h2 className="font-display text-[1.15rem] font-bold mt-4 mb-2">Recent sessions</h2>
          {state.sessions.length ? (
            state.sessions
              .slice(-5)
              .reverse()
              .map((session, idx) => (
                <div
                  key={`${session.date}-${idx}`}
                  className="flex items-center gap-2.5 py-2.5 border-b last:border-b-0"
                  style={{ borderColor: 'var(--bd)' }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: getCourseColor(state.courses, session.courseId) }}
                    aria-hidden="true"
                  />
                  <span className="flex-1">{getCourseCode(state.courses, session.courseId)}</span>
                  <span className="text-[0.85rem] tabular" style={{ color: 'var(--mu)' }}>
                    {session.min} min · {formatShortDate(session.date)}
                  </span>
                </div>
              ))
          ) : (
            <EmptyState message="Finish a focus session to log it here." />
          )}
        </section>
      </div>
    </div>
  );
}
