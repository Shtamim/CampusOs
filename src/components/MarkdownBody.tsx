import React from 'react';

interface MarkdownBodyProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded-[5px] text-[0.9em]"
          style={{ backgroundColor: 'var(--s2)' }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function MarkdownBody({ content }: MarkdownBodyProps) {
  const lines = String(content ?? '').split('\n');

  return (
    <div className="space-y-1 text-[0.95rem] leading-relaxed">
      {lines.map((line, index) => {
        if (line.startsWith('### ')) {
          return (
            <h3 key={index} className="font-display font-bold text-base mt-2 mb-1">
              {renderInline(line.slice(4))}
            </h3>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <div key={index} className="flex items-start gap-2 pl-2">
              <span aria-hidden="true" style={{ color: 'var(--mu)' }}>
                •
              </span>
              <span>{renderInline(line.slice(2))}</span>
            </div>
          );
        }
        if (!line.trim()) {
          return <div key={index} className="h-1.5" />;
        }
        return <p key={index}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
