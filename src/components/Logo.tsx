export function Logo() {
  return (
    <div className="font-display font-extrabold text-[1.25rem] px-2.5 pt-1 pb-3.5 flex items-center gap-2 select-none">
      <svg width="30" height="30" viewBox="0 0 32 32" role="img" aria-label="CampusOS logo" className="shrink-0">
        <rect width="32" height="32" rx="9" style={{ fill: 'var(--ac)' }} />
        <path
          d="M12 5v4M16 5v4M20 5v4M12 23v4M16 23v4M20 23v4M5 12h4M5 16h4M5 20h4M23 12h4M23 16h4M23 20h4"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <rect x="9" y="9" width="14" height="14" rx="3" fill="#fff" />
        <path
          d="M19 13.2h-2.6a2.8 2.8 0 0 0 0 5.6H19"
          style={{ fill: 'none', stroke: 'var(--ac)', strokeWidth: 2, strokeLinecap: 'round' }}
        />
        <circle cx="20.4" cy="16" r="1.2" style={{ fill: 'var(--ac)' }} />
      </svg>
      <span>CampusOS</span>
    </div>
  );
}
