import { useState } from 'react';
import type { CampusState, Note } from '../types';
import { getCourseCode, getCourseColor } from '../utils/campus';
import { MarkdownBody } from '../components/MarkdownBody';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface NotesPageProps {
  state: CampusState;
  onAddNote: () => void;
  onEditNote: (note: Note) => void;
  onDeleteNote: (note: Note) => void;
  onTogglePin: (id: string) => void;
}

export function NotesPage({
  state,
  onAddNote,
  onEditNote,
  onDeleteNote,
  onTogglePin,
}: NotesPageProps) {
  const [query, setQuery] = useState('');

  const filtered = state.notes
    .filter((n) => {
      const tagsText = Array.isArray(n.tags) ? n.tags.join(',') : String(n.tags || '');
      return `${n.title} ${n.body} ${tagsText}`.toLowerCase().includes(query.toLowerCase());
    })
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return (
    <div>
      <PageHeader
        title="Notes"
        subtitle="Markdown notes with tags and search."
        action={
          <button
            type="button"
            onClick={onAddNote}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ New note
          </button>
        }
      />

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search notes…"
        aria-label="Search notes"
        className="w-full px-3 py-2.5 rounded-[10px] border mb-3.5"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
      />

      {filtered.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((note) => {
            const tags = (Array.isArray(note.tags)
              ? note.tags
              : String(note.tags || '').split(',')
            )
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <article
                key={note.id}
                className="rounded-2xl p-4 border flex flex-col justify-between"
                style={{
                  backgroundColor: 'var(--s1)',
                  borderColor: 'var(--bd)',
                  boxShadow: 'var(--sh)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <h2 className="font-display text-[1.15rem] font-bold">{note.title}</h2>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePin(note.id)}
                        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                        className="px-2 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                        style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                      >
                        {note.pinned ? '★' : '☆'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditNote(note)}
                        className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                        style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note)}
                        aria-label={`Delete ${note.title}`}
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
                  </div>
                  <MarkdownBody content={note.body} />
                </div>

                <div
                  className="mt-3 pt-2.5 border-t flex flex-wrap items-center gap-2 text-[0.8rem]"
                  style={{ borderColor: 'var(--bd)', color: 'var(--mu)' }}
                >
                  <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--tx)' }}>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: getCourseColor(state.courses, note.courseId) }}
                      aria-hidden="true"
                    />
                    {getCourseCode(state.courses, note.courseId)}
                  </span>
                  {tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <EmptyState message="No notes match." />
        </div>
      )}
    </div>
  );
}
