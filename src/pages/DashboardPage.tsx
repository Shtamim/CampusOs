import type { CampusState, DeadlineEvent, PageId } from '../types';
import {
  dayDiff,
  getActiveDeadlines,
  getCourseCode,
  getCourseColor,
  getStudiedMinutes,
} from '../utils/campus';
import { DeadlineRow, EmptyState, PageHeader } from '../components/UiPrimitives';
import { WorkloadChart } from '../components/WorkloadChart';

interface DashboardPageProps {
  state: CampusState;
  onNavigate: (page: PageId) => void;
  onToggleEvent: (id: string) => void;
  onEditEvent: (event: DeadlineEvent) => void;
  onDeleteEvent: (event: DeadlineEvent) => void;
}

export function DashboardPage({
  state,
  onNavigate,
  onToggleEvent,
  onEditEvent,
  onDeleteEvent,
}: DashboardPageProps) {
  const active = getActiveDeadlines(state.events);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const dueThisWeek = active.filter((e) => dayDiff(e.date) >= 0 && dayDiff(e.date) <= 7).length;
  const overdueCount = active.filter((e) => dayDiff(e.date) < 0).length;
  const studiedHours = (getStudiedMinutes(state.sessions, 7) / 60).toFixed(1);
  const completionPct = state.events.length
    ? Math.round((state.events.filter((e) => e.status === 'done').length / state.events.length) * 100)
    : 0;

  const todayDay = new Date().getDay();
  const todayClasses = state.timetable
    .filter((t) => Number(t.day) === todayDay)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div>
      <PageHeader title={greeting} subtitle={`${dueThisWeek} deadlines in the next 7 days.`} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <strong className="block font-display text-[2rem] font-bold tabular leading-tight">
            {overdueCount}
          </strong>
          <span className="text-[0.85rem]" style={{ color: 'var(--mu)' }}>
            Overdue
          </span>
        </div>
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <strong className="block font-display text-[2rem] font-bold tabular leading-tight">
            {active.length}
          </strong>
          <span className="text-[0.85rem]" style={{ color: 'var(--mu)' }}>
            Open deadlines
          </span>
        </div>
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <strong className="block font-display text-[2rem] font-bold tabular leading-tight">
            {studiedHours}h
          </strong>
          <span className="text-[0.85rem]" style={{ color: 'var(--mu)' }}>
            Studied this week
          </span>
        </div>
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <strong className="block font-display text-[2rem] font-bold tabular leading-tight">
            {completionPct}%
          </strong>
          <span className="text-[0.85rem]" style={{ color: 'var(--mu)' }}>
            Completed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mt-3.5">
        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold flex items-center justify-between mb-2.5">
            <span>Next up</span>
            <button
              type="button"
              onClick={() => onNavigate('deadlines')}
              className="text-[0.85rem] font-medium hover:underline"
              style={{ color: 'var(--mu)' }}
            >
              All
            </button>
          </h2>
          {active.length ? (
            active.slice(0, 5).map((ev) => (
              <DeadlineRow
                key={ev.id}
                event={ev}
                courses={state.courses}
                onToggle={onToggleEvent}
                onEdit={onEditEvent}
                onDelete={onDeleteEvent}
              />
            ))
          ) : (
            <EmptyState message="Nothing due. Add a deadline to start planning." />
          )}
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-2.5">Today’s classes</h2>
          {todayClasses.length ? (
            todayClasses.map((entry) => (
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
                  <div className="text-[0.82rem]" style={{ color: 'var(--mu)' }}>
                    {entry.start}
                    {entry.end ? `–${entry.end}` : ''} {entry.room || ''}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState message="No classes today." />
          )}

          <h2 className="font-display text-[1.15rem] font-bold flex items-center justify-between mt-4 mb-2.5">
            <span>Workload, next 7 days</span>
            <button
              type="button"
              onClick={() => onNavigate('workload')}
              className="text-[0.85rem] font-medium hover:underline"
              style={{ color: 'var(--mu)' }}
            >
              Details
            </button>
          </h2>
          <WorkloadChart events={state.events} daysCount={7} />
        </section>
      </div>
    </div>
  );
}
