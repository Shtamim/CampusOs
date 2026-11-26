import { useState } from 'react';
import type { CampusState, GradeItem } from '../types';
import {
  getCourseCode,
  getCourseColor,
  gradePointOf,
  weightedAverage,
} from '../utils/campus';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface GradesPageProps {
  state: CampusState;
  onAddGrade: () => void;
  onEditGrade: (grade: GradeItem) => void;
  onDeleteGrade: (grade: GradeItem) => void;
}

export function GradesPage({
  state,
  onAddGrade,
  onEditGrade,
  onDeleteGrade,
}: GradesPageProps) {
  const [selectedCourseId, setSelectedCourseId] = useState(state.courses[0]?.id || '');
  const [targetPct, setTargetPct] = useState('80');
  const [finalWeight, setFinalWeight] = useState('40');

  const courseRows = state.courses.map((course) => ({
    course,
    avg: weightedAverage(state.grades.filter((g) => g.courseId === course.id)),
  }));
  const gradedRows = courseRows.filter((r) => r.avg !== null);
  const totalCredits = gradedRows.reduce((sum, r) => sum + r.course.credits, 0);
  const gpa =
    gradedRows.length && totalCredits > 0
      ? gradedRows.reduce((sum, r) => sum + gradePointOf(r.avg!.p) * r.course.credits, 0) /
        totalCredits
      : 0;

  const activeCourseId = state.courses.some((c) => c.id === selectedCourseId)
    ? selectedCourseId
    : state.courses[0]?.id || '';

  const courseMarks = state.grades.filter((g) => g.courseId === activeCourseId);
  const earnedWeightScore = courseMarks.reduce((sum, g) => sum + (g.score / g.out) * g.w, 0);
  const wNum = Number(finalWeight);
  const tNum = Number(targetPct);
  const neededScore = wNum > 0 ? ((tNum - earnedWeightScore) / wNum) * 100 : 0;

  let calcMessage = 'Enter the final weight.';
  if (wNum > 0) {
    if (neededScore > 100) {
      calcMessage = `Not reachable: you’d need ${neededScore.toFixed(1)}% in the final.`;
    } else if (neededScore <= 0) {
      calcMessage = 'You’ve already reached this target.';
    } else {
      calcMessage = `You need ${neededScore.toFixed(1)}% in the final exam.`;
    }
  }

  return (
    <div>
      <PageHeader
        title="Grades"
        subtitle="Weighted marks, GPA and target calculator."
        action={
          <button
            type="button"
            onClick={onAddGrade}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add marks
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold flex items-center justify-between mb-2.5">
            <span>Courses</span>
            <span
              className="text-[0.78rem] px-2.5 py-0.5 rounded-full font-semibold tabular"
              style={{ backgroundColor: '#1f9d6b22', color: 'var(--ok)' }}
            >
              GPA ≈ {gpa.toFixed(2)}
            </span>
          </h2>

          {courseRows.length ? (
            courseRows.map(({ course, avg }) => (
              <div
                key={course.id}
                className="flex items-center gap-2.5 py-2.5 border-b last:border-b-0"
                style={{ borderColor: 'var(--bd)' }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: course.color }}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold mb-1">{course.code}</div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--s2)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${avg ? Math.min(100, avg.p) : 0}%`,
                        backgroundColor: 'var(--ac)',
                      }}
                    />
                  </div>
                </div>
                <span className="tabular font-medium">
                  {avg ? `${avg.p.toFixed(1)}%` : '—'}
                </span>
              </div>
            ))
          ) : (
            <EmptyState message="Add a course first." />
          )}

          <p className="text-[0.83rem] mt-3" style={{ color: 'var(--mu)' }}>
            GPA uses a common 4.0 scale; edit marks to match your university.
          </p>
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-2">Target calculator</h2>

          <label
            htmlFor="grade-calc-course"
            className="block text-[0.82rem] mt-2.5 mb-1"
            style={{ color: 'var(--mu)' }}
          >
            Course
          </label>
          <select
            id="grade-calc-course"
            value={activeCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          >
            {state.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
          </select>

          <label
            htmlFor="grade-calc-target"
            className="block text-[0.82rem] mt-2.5 mb-1"
            style={{ color: 'var(--mu)' }}
          >
            Target overall %
          </label>
          <input
            id="grade-calc-target"
            type="number"
            value={targetPct}
            onChange={(e) => setTargetPct(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <label
            htmlFor="grade-calc-weight"
            className="block text-[0.82rem] mt-2.5 mb-1"
            style={{ color: 'var(--mu)' }}
          >
            Final exam weight %
          </label>
          <input
            id="grade-calc-weight"
            type="number"
            value={finalWeight}
            onChange={(e) => setFinalWeight(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <div
            className="font-display font-semibold text-[1.1rem] mt-3 tabular"
            style={{ color: 'var(--ac)' }}
          >
            {calcMessage}
          </div>
        </section>
      </div>

      <section
        className="rounded-2xl p-4 border mt-3.5"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        <h2 className="font-display text-[1.15rem] font-bold mb-2">All marks</h2>
        {state.grades.length ? (
          state.grades.map((grade) => (
            <div
              key={grade.id}
              className="flex items-center gap-2.5 py-2.5 border-b last:border-b-0"
              style={{ borderColor: 'var(--bd)' }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: getCourseColor(state.courses, grade.courseId) }}
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{grade.title}</div>
                <div className="text-[0.82rem]" style={{ color: 'var(--mu)' }}>
                  {getCourseCode(state.courses, grade.courseId)} · weight {grade.w}%
                </div>
              </div>
              <strong className="tabular">
                {grade.score}/{grade.out}
              </strong>
              <button
                type="button"
                onClick={() => onEditGrade(grade)}
                className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDeleteGrade(grade)}
                aria-label={`Delete ${grade.title}`}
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
          <EmptyState message="No marks yet." />
        )}
      </section>
    </div>
  );
}
