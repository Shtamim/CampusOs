import { useEffect, useRef, useState } from 'react';

export interface PaletteCommand {
  label: string;
  run: () => void;
}

interface CommandPaletteProps {
  commands: PaletteCommand[];
  onClose: () => void;
}

export function CommandPalette({ commands, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div
      className="fixed inset-0 z-30 flex justify-center items-start pt-[10vh] p-3.5 bg-black/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-[480px] max-h-[75vh] overflow-y-auto rounded-[18px] p-5 border"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && filtered[0]) {
              e.preventDefault();
              onClose();
              filtered[0].run();
            } else if (e.key === 'Escape') {
              onClose();
            }
          }}
          placeholder="Type a command…"
          aria-label="Command"
          className="w-full px-3 py-2.5 rounded-[10px] border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
        />
        <div className="mt-2.5 space-y-1">
          {filtered.length ? (
            filtered.map((cmd, i) => (
              <button
                key={`${cmd.label}-${i}`}
                type="button"
                onClick={() => {
                  onClose();
                  cmd.run();
                }}
                className="w-full text-left px-3.5 py-2 rounded-[10px] font-semibold border transition-colors hover:border-[var(--ac)]"
                style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
              >
                {cmd.label}
              </button>
            ))
          ) : (
            <p className="text-center py-4 text-[0.88rem]" style={{ color: 'var(--mu)' }}>
              No matching commands.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
