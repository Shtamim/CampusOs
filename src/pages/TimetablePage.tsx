import type { CampusState, TimetableEntry } from '../types';
import { DAYS_OF_WEEK, getCourseCode, getCourseColor } from '../utils/campus';
import { PageHeader } from '../components/UiPrimitives';

interface TimetablePageProps {
  state: CampusState;
  onAddClass: () => void;
  onEditClass: (entry: TimetableEntry) => void;
  onDeleteClass: (entry: TimetableEntry) => void;
}

export function TimetablePage({
  state,
  onAddClass,
  onEditClass,
  onDeleteClass,
}: TimetablePageProps) {
  return (
    <div>
      <PageHeader
        title="Timetable"
        subtitle="Your weekly class routine."
        action={
          <button
            type="button"
            onClick={onAddClass}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add class
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {DAYS_OF_WEEK.map((dayName, dayIndex) => {
          const dayEntries = state.timetable
            .filter((t) => Number(t.day) === dayIndex)
            .sort((a, b) => a.start.localeCompare(b.start));

          return (
            <section
              key={dayName}
              className="rounded-2xl p-4 border"
              style={{
                backgroundColor: 'var(--s1)',
                borderColor: 'var(--bd)',
                boxShadow: 'var(--sh)',
              }}
            >
              <h2 className="font-display text-[1.15rem] font-bold mb-2">{dayName}</h2>
              {dayEntries.length ? (
                dayEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-2.5 py-2.5 border-b last:border-b-0"
                    style={{ borderColor: 'var(--bd)' }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: getCourseColor(state.courses, entry.courseId) }}
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate">
                        {getCourseCode(state.courses, entry.courseId)}
                      </div>
                      <div className="text-[0.82rem] tabular" style={{ color: 'var(--mu)' }}>
                        {entry.start}
                        {entry.end ? `–${entry.end}` : ''} {entry.room || ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditClass(entry)}
                      className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                      style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClass(entry)}
                      aria-label="Delete class"
                      className="px-2 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                      style={{
                        backgroundColor: 'var(--s2)',
                        borderColor: 'var(--bd)',
                        color: 'var(--er)',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))
              ) : (
                <span className="text-[0.85rem]" style={{ color: 'var(--mu)' }}>
                  Free
                </span>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
