import { useState } from 'react';
import type { BoardTask, CampusState, DeadlineStatus } from '../types';
import { dueLabel, getCourseCode } from '../utils/campus';
import { PageHeader } from '../components/UiPrimitives';

interface BoardPageProps {
  state: CampusState;
  onAddTask: () => void;
  onEditTask: (task: BoardTask) => void;
  onDeleteTask: (task: BoardTask) => void;
  onMoveTask: (taskId: string, status: DeadlineStatus) => void;
}

const COLUMNS: Array<{ key: DeadlineStatus; label: string }> = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'In progress' },
  { key: 'done', label: 'Done' },
];

export function BoardPage({
  state,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
}: BoardPageProps) {
  const [dragOverCol, setDragOverCol] = useState<DeadlineStatus | null>(null);

  return (
    <div>
      <PageHeader
        title="Task board"
        subtitle="Drag cards between columns."
        action={
          <button
            type="button"
            onClick={onAddTask}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add task
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {COLUMNS.map((col) => {
          const items = state.tasks.filter((t) => (t.s || 'todo') === col.key);
          const isOver = dragOverCol === col.key;

          return (
            <div
              key={col.key}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCol(col.key);
              }}
              onDragLeave={() => setDragOverCol((curr) => (curr === col.key ? null : curr))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCol(null);
                const taskId = e.dataTransfer.getData('text/plain');
                if (taskId) {
                  onMoveTask(taskId, col.key);
                }
              }}
              className="rounded-[14px] p-2.5 min-h-[220px] transition-colors"
              style={{
                backgroundColor: 'var(--s2)',
                outline: isOver ? '2px dashed var(--ac)' : undefined,
              }}
            >
              <div className="font-semibold px-1 flex items-center gap-1.5">
                <span>{col.label}</span>
                <span className="text-[0.85rem] font-normal tabular" style={{ color: 'var(--mu)' }}>
                  {items.length}
                </span>
              </div>

              <div className="space-y-2 mt-2">
                {items.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', task.id);
                    }}
                    className="rounded-2xl p-3 border cursor-grab active:cursor-grabbing"
                    style={{
                      backgroundColor: 'var(--s1)',
                      borderColor: 'var(--bd)',
                      boxShadow: 'var(--sh)',
                    }}
                  >
                    <div className="font-semibold">{task.title}</div>
                    <p className="text-[0.84rem] mt-0.5" style={{ color: 'var(--mu)' }}>
                      {getCourseCode(state.courses, task.courseId)}
                      {task.due ? ` · ${dueLabel(task.due)}` : ''}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="px-2 py-0.5 text-[0.82rem] font-semibold rounded-[8px] border hover:border-[var(--ac)]"
                        style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task)}
                        className="px-2 py-0.5 text-[0.82rem] font-semibold rounded-[8px] border hover:border-[var(--ac)]"
                        style={{
                          backgroundColor: 'var(--s2)',
                          borderColor: 'var(--bd)',
                          color: 'var(--er)',
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
