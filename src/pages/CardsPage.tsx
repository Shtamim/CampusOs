import { useState } from 'react';
import type { CampusState, Flashcard } from '../types';
import { getCourseCode } from '../utils/campus';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface CardsPageProps {
  state: CampusState;
  onAddCard: () => void;
  onEditCard: (card: Flashcard) => void;
  onDeleteCard: (card: Flashcard) => void;
}

export function CardsPage({ state, onAddCard, onEditCard, onDeleteCard }: CardsPageProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = state.cards;
  const activeIndex = cards.length ? index % cards.length : 0;
  const current = cards[activeIndex];

  return (
    <div>
      <PageHeader
        title="Flashcards"
        subtitle="Tap a card to flip it."
        action={
          <button
            type="button"
            onClick={onAddCard}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add card
          </button>
        }
      />

      {current ? (
        <div>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[190px] grid place-items-center text-center font-display font-semibold text-[1.3rem] p-6 rounded-2xl border transition-colors hover:border-[var(--ac)]"
            style={{
              backgroundColor: 'var(--s1)',
              borderColor: 'var(--bd)',
              boxShadow: 'var(--sh)',
            }}
          >
            <span>{flipped ? current.a : current.q}</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => {
                setIndex((i) => Math.max(0, i - 1));
                setFlipped(false);
              }}
              className="px-3.5 py-2 rounded-[10px] font-semibold border hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              ‹ Prev
            </button>
            <span className="text-[0.88rem] tabular" style={{ color: 'var(--mu)' }}>
              {activeIndex + 1} / {cards.length} · {getCourseCode(state.courses, current.courseId)}
            </span>
            <button
              type="button"
              onClick={() => {
                setIndex((i) => i + 1);
                setFlipped(false);
              }}
              className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold"
            >
              Next ›
            </button>
            <button
              type="button"
              onClick={() => onEditCard(current)}
              className="px-3.5 py-2 rounded-[10px] font-semibold border hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDeleteCard(current)}
              className="px-3.5 py-2 rounded-[10px] font-semibold border hover:border-[var(--ac)]"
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
      ) : (
        <div
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <EmptyState
            message="No flashcards yet."
            action={
              <button
                type="button"
                onClick={onAddCard}
                className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold"
              >
                Create a card
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}
