import type { CampusState, Course } from '../types';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface AttendancePageProps {
  state: CampusState;
  onChangeRequired: (req: number) => void;
  onMarkPresent: (courseId: string) => void;
  onMarkAbsent: (courseId: string) => void;
  onUndo: (courseId: string) => void;
  onEditAttendance: (course: Course) => void;
}

export function AttendancePage({
  state,
  onChangeRequired,
  onMarkPresent,
  onMarkAbsent,
  onUndo,
  onEditAttendance,
}: AttendancePageProps) {
  const req = state.cfg.req;

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Know how many classes you can still skip." />

      <div className="mb-3.5 max-w-[240px]">
        <label
          htmlFor="required-attendance"
          className="block text-[0.82rem] mb-1"
          style={{ color: 'var(--mu)' }}
        >
          Required attendance %
        </label>
        <input
          id="required-attendance"
          type="number"
          min={1}
          max={99}
          value={req}
          onChange={(e) => {
            const val = Math.min(99, Math.max(1, Number(e.target.value) || 75));
            onChangeRequired(val);
          }}
          className="w-full px-3 py-2 rounded-[10px] border tabular"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
        />
      </div>

      {state.courses.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {state.courses.map((course) => {
            const record = state.att[course.id] || { a: 0, t: 0 };
            const pct = record.t ? (record.a / record.t) * 100 : 100;
            const canSkip = Math.floor(record.a / (req / 100) - record.t);
            const needNext = Math.ceil(((req / 100) * record.t - record.a) / (1 - req / 100));
            const isBelow = pct < req;

            return (
              <div
                key={course.id}
                className="rounded-2xl p-4 border"
                style={{
                  backgroundColor: 'var(--s1)',
                  borderColor: 'var(--bd)',
                  boxShadow: 'var(--sh)',
                }}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="font-display text-[1.15rem] font-bold">{course.code}</h2>
                  <span
                    className="text-[0.78rem] px-2.5 py-0.5 rounded-full font-semibold tabular"
                    style={{
                      backgroundColor: isBelow ? '#d9455f22' : '#1f9d6b22',
                      color: isBelow ? 'var(--er)' : 'var(--ok)',
                    }}
                  >
                    {pct.toFixed(0)}%
                  </span>
                </div>

                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--s2)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, pct)}%`, backgroundColor: 'var(--ac)' }}
                  />
                </div>

                <p className="text-[0.85rem] my-2.5 tabular" style={{ color: 'var(--mu)' }}>
                  {record.a}/{record.t} classes ·{' '}
                  {isBelow
                    ? `attend the next ${Math.max(1, needNext)} classes to recover`
                    : `you can skip ${Math.max(0, canSkip)} more`}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onMarkPresent(course.id)}
                    className="px-2.5 py-1 text-[0.85rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                    style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkAbsent(course.id)}
                    className="px-2.5 py-1 text-[0.85rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                    style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                  >
                    Absent
                  </button>
                  <button
                    type="button"
                    onClick={() => onUndo(course.id)}
                    className="px-2.5 py-1 text-[0.85rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                    style={{
                      backgroundColor: 'var(--s2)',
                      borderColor: 'var(--bd)',
                      color: 'var(--er)',
                    }}
                  >
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditAttendance(course)}
                    className="px-2.5 py-1 text-[0.85rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                    style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                  >
                    Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <EmptyState message="Add a course first." />
        </div>
      )}
    </div>
  );
}
