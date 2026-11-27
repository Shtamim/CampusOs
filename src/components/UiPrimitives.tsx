import React, { useEffect, useRef, useState } from 'react';
import type { Course, DeadlineEvent, FieldDef } from '../types';
import { dayDiff, dueLabel, formatShortDate, getCourseCode, getCourseColor } from '../utils/campus';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      <div className="min-w-0">
        <h1 className="font-display text-[1.6rem] md:text-[2rem] leading-[1.1] font-bold text-balance">
          {title}
        </h1>
        <p className="text-[0.88rem] mt-1" style={{ color: 'var(--mu)' }}>
          {subtitle}
        </p>
      </div>
      <div className="flex-1" />
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface EmptyStateProps {
  message: string;
  action?: React.ReactNode;
}

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="text-center py-7 px-3 text-[0.92rem]" style={{ color: 'var(--mu)' }}>
      <p>{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

interface DeadlineRowProps {
  event: DeadlineEvent;
  courses: Course[];
  onToggle: (id: string) => void;
  onEdit: (event: DeadlineEvent) => void;
  onDelete: (event: DeadlineEvent) => void;
}

export function DeadlineRow({ event, courses, onToggle, onEdit, onDelete }: DeadlineRowProps) {
  const diff = dayDiff(event.date);
  const isDone = event.status === 'done';
  const statusTone = !isDone && diff < 0 ? 'er' : !isDone && diff <= 2 ? 'wa' : 'default';

  const statusColorStyle: React.CSSProperties =
    statusTone === 'er'
      ? { backgroundColor: '#d9455f22', color: 'var(--er)' }
      : statusTone === 'wa'
        ? { backgroundColor: '#d98a1422', color: 'var(--wa)' }
        : { backgroundColor: 'var(--s2)', color: 'var(--mu)' };

  return (
    <div
      className="flex items-center gap-2.5 py-2.5 border-b last:border-b-0"
      style={{ borderColor: 'var(--bd)' }}
    >
      <input
        type="checkbox"
        checked={isDone}
        onChange={() => onToggle(event.id)}
        aria-label={`Mark ${event.title} as done`}
        className="w-4 h-4 shrink-0 cursor-pointer accent-[var(--ac)]"
      />
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: getCourseColor(courses, event.courseId) }}
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0">
        <div
          className={`font-semibold truncate ${isDone ? 'line-through opacity-60' : ''}`}
        >
          {event.title}
        </div>
        <div className="text-[0.82rem] truncate" style={{ color: 'var(--mu)' }}>
          {getCourseCode(courses, event.courseId)} · {event.type} · {formatShortDate(event.date)}
        </div>
      </div>
      <span
        className="text-[0.75rem] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 tabular"
        style={statusColorStyle}
      >
        {isDone ? 'Done' : dueLabel(event.date)}
      </span>
      <button
        type="button"
        onClick={() => onEdit(event)}
        className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border transition-colors whitespace-nowrap shrink-0 hover:border-[var(--ac)]"
        style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
      >
        Edit
      </button>
      <button
        type="button"
        onClick={() => onDelete(event)}
        aria-label={`Delete ${event.title}`}
        className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border transition-colors whitespace-nowrap shrink-0 hover:border-[var(--ac)]"
        style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)', color: 'var(--er)' }}
      >
        ✕
      </button>
    </div>
  );
}

interface ModalFormProps {
  title: string;
  fields: FieldDef[];
  initialValues: Record<string, unknown>;
  onClose: () => void;
  onSave: (values: Record<string, unknown>) => void;
}

export function ModalForm({ title, fields, initialValues, onClose, onSave }: ModalFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) {
      if (initialValues[f.key] !== undefined) {
        init[f.key] = Array.isArray(initialValues[f.key])
          ? (initialValues[f.key] as string[]).join(', ')
          : initialValues[f.key];
      } else if (f.type === 'select' && f.options?.length) {
        init[f.key] = f.options[0][0];
      } else {
        init[f.key] = '';
      }
    }
    return init;
  });

  const firstInputRef = useRef<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const output: Record<string, unknown> = { ...values };
    for (const f of fields) {
      if (f.type === 'number') {
        output[f.key] = Number(output[f.key] || 0);
      }
    }
    onSave(output);
  };

  return (
    <div
      className="fixed inset-0 z-30 grid place-items-center p-3.5 bg-black/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-[480px] max-h-[90vh] overflow-y-auto rounded-[18px] p-5 border"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        <h2 className="font-display text-[1.2rem] font-bold mb-2">{title}</h2>
        <form onSubmit={handleSubmit}>
          {fields.map((field, idx) => {
            const val = values[field.key] ?? '';
            return (
              <div key={field.key}>
                <label
                  htmlFor={`field-${field.key}`}
                  className="block text-[0.82rem] mt-2.5 mb-1"
                  style={{ color: 'var(--mu)' }}
                >
                  {field.label}
                </label>
                {field.type === 'select' ? (
                  <select
                    id={`field-${field.key}`}
                    ref={idx === 0 ? (el) => { firstInputRef.current = el; } : undefined}
                    value={String(val)}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-[10px] border"
                    style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
                  >
                    {field.options?.map(([optVal, optLabel]) => (
                      <option key={String(optVal)} value={String(optVal)}>
                        {optLabel}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    id={`field-${field.key}`}
                    ref={idx === 0 ? (el) => { firstInputRef.current = el; } : undefined}
                    value={String(val)}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    required={field.required}
                    className="w-full min-h-[115px] px-3 py-2 rounded-[10px] border resize-y"
                    style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
                  />
                ) : (
                  <input
                    id={`field-${field.key}`}
                    ref={idx === 0 ? (el) => { firstInputRef.current = el; } : undefined}
                    type={field.type || 'text'}
                    step={field.type === 'number' ? 'any' : undefined}
                    value={String(val)}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    required={field.required}
                    className="w-full px-3 py-2 rounded-[10px] border"
                    style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
                  />
                )}
              </div>
            );
          })}
          <div className="flex justify-end gap-2.5 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-4 py-2 rounded-[10px] font-semibold border border-transparent"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  title,
  message,
  confirmLabel = 'Delete',
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 grid place-items-center p-3.5 bg-black/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-[400px] rounded-[18px] p-5 border"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        <h2 className="font-display text-[1.15rem] font-bold">{title}</h2>
        <p className="mt-2 text-[0.92rem]" style={{ color: 'var(--mu)' }}>
          {message}
        </p>
        <div className="flex justify-end gap-2.5 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)]"
            style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-[10px] font-semibold text-white"
            style={{ backgroundColor: 'var(--er)' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
