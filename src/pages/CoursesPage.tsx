import type { CampusState, Course } from '../types';
import { getActiveDeadlines } from '../utils/campus';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface CoursesPageProps {
  state: CampusState;
  onAddCourse: () => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (course: Course) => void;
}

export function CoursesPage({
  state,
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
}: CoursesPageProps) {
  const active = getActiveDeadlines(state.events);

  return (
    <div>
      <PageHeader
        title="Courses"
        subtitle="Everything for each class in one place."
        action={
          <button
            type="button"
            onClick={onAddCourse}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add course
          </button>
        }
      />

      {state.courses.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {state.courses.map((course) => {
            const att = state.att[course.id] || { a: 0, t: 0 };
            const gradedCount = state.grades.filter((g) => g.courseId === course.id).length;
            const openDeadlines = active.filter((e) => e.courseId === course.id).length;
            const notesCount = state.notes.filter((n) => n.courseId === course.id).length;
            const attText = att.t
              ? `${Math.round((att.a / att.t) * 100)}% attendance`
              : 'no attendance yet';

            return (
              <div
                key={course.id}
                className="rounded-2xl p-4 border"
                style={{
                  backgroundColor: 'var(--s1)',
                  borderColor: 'var(--bd)',
                  borderTopWidth: '4px',
                  borderTopColor: course.color,
                  boxShadow: 'var(--sh)',
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-[1.15rem] font-bold">{course.code}</h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditCourse(course)}
                      className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border transition-colors hover:border-[var(--ac)]"
                      style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course)}
                      className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border transition-colors hover:border-[var(--ac)]"
                      style={{
                        backgroundColor: 'var(--s2)',
                        borderColor: 'var(--bd)',
                        color: 'var(--er)',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="font-semibold">{course.name}</div>
                <p className="text-[0.85rem]" style={{ color: 'var(--mu)' }}>
                  {course.credits} credits {course.teacher ? `· ${course.teacher}` : ''}
                </p>
                <p className="text-[0.85rem] mt-2 tabular" style={{ color: 'var(--mu)' }}>
                  {openDeadlines} open deadlines · {notesCount} notes · {attText} · {gradedCount}{' '}
                  graded
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <EmptyState
            message="No courses yet."
            action={
              <button
                type="button"
                onClick={onAddCourse}
                className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold"
              >
                Add your first course
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}
