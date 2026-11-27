import { useState } from 'react';
import type { CampusState, DeadlineEvent, DeadlineStatus } from '../types';
import { getCourseColor, toIsoDate, todayIso } from '../utils/campus';
import { DeadlineRow, EmptyState, PageHeader } from '../components/UiPrimitives';

interface DeadlinesPageProps {
  state: CampusState;
  onAddEvent: () => void;
  onEditEvent: (event: DeadlineEvent) => void;
  onDeleteEvent: (event: DeadlineEvent) => void;
  onToggleEvent: (id: string) => void;
}

export function DeadlinesPage({
  state,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleEvent,
}: DeadlinesPageProps) {
  const [view, setView] = useState<'list' | 'cal'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | DeadlineStatus>('todo');
  const [calMonth, setCalMonth] = useState(() => new Date());

  const sortedEvents = [...state.events].sort((a, b) => a.date.localeCompare(b.date));
  const filteredEvents =
    statusFilter === 'all' ? sortedEvents : sortedEvents.filter((e) => e.status === statusFilter);

  const year = calMonth.getFullYear();
  const month = calMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = todayIso();

  return (
    <div>
      <PageHeader
        title="Deadlines"
        subtitle="Assignments, exams, quizzes and labs."
        action={
          <button
            type="button"
            onClick={onAddEvent}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add deadline
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 mb-3.5">
        <button
          type="button"
          onClick={() => setView('list')}
          className={`px-3 py-1.5 rounded-full border text-[0.9rem] font-medium whitespace-nowrap shrink-0 ${
            view === 'list' ? 'btn-primary border-transparent' : ''
          }`}
          style={view === 'list' ? undefined : { backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
        >
          List
        </button>
        <button
          type="button"
          onClick={() => setView('cal')}
          className={`px-3 py-1.5 rounded-full border text-[0.9rem] font-medium whitespace-nowrap shrink-0 ${
            view === 'cal' ? 'btn-primary border-transparent' : ''
          }`}
          style={view === 'cal' ? undefined : { backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
        >
          Calendar
        </button>

        {view === 'list' &&
          (['all', 'todo', 'doing', 'done'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-full border text-[0.9rem] font-medium whitespace-nowrap shrink-0 ${
                statusFilter === tab ? 'btn-primary border-transparent' : ''
              }`}
              style={
                statusFilter === tab
                  ? undefined
                  : { backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }
              }
            >
              {tab}
            </button>
          ))}
      </div>

      {view === 'list' ? (
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          {filteredEvents.length ? (
            filteredEvents.map((ev) => (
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
            <EmptyState message="No deadlines here." />
          )}
        </div>
      ) : (
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => setCalMonth(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="px-2.5 py-1 text-[0.9rem] font-semibold rounded-[10px] border"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              ‹
            </button>
            <h2 className="font-display text-[1.15rem] font-bold">
              {calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <button
              type="button"
              onClick={() => setCalMonth(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="px-2.5 py-1 text-[0.9rem] font-semibold rounded-[10px] border"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div
                key={`${d}-${i}`}
                className="text-center text-[0.78rem] py-1"
                style={{ color: 'var(--mu)' }}
              >
                {d}
              </div>
            ))}
            {Array.from({ length: firstWeekday }, (_, i) => (
              <div
                key={`pad-${i}`}
                className="min-h-[68px] p-1.5 rounded-[10px] opacity-30"
                style={{ backgroundColor: 'var(--s2)' }}
              />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const dateStr = toIsoDate(new Date(year, month, i + 1));
              const dayEvents = state.events.filter((e) => e.date === dateStr);
              const isToday = dateStr === todayStr;

              return (
                <div
                  key={dateStr}
                  className="min-h-[68px] p-1.5 rounded-[10px] text-[0.78rem] overflow-hidden"
                  style={{
                    backgroundColor: 'var(--s2)',
                    outline: isToday ? '2px solid var(--ac)' : undefined,
                  }}
                >
                  <div className="tabular font-medium">{i + 1}</div>
                  {dayEvents.map((ev) => (
                    <span
                      key={ev.id}
                      title={ev.title}
                      className="block truncate text-[0.7rem] mt-0.5 px-1 py-0.5 rounded-[5px]"
                      style={{
                        backgroundColor: `${getCourseColor(state.courses, ev.courseId)}33`,
                        color: 'var(--tx)',
                      }}
                    >
                      {ev.title}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
