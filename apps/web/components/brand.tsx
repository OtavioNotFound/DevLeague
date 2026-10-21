import Link from 'next/link';

export function Brand({ compact = false, href }: { compact?: boolean; href?: string }) {
  return (
    <Link className="brand" href={href ?? (compact ? '/home' : '/')} aria-label="DevLeague — início">
      <svg className="brand-symbol" aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="m11 6-9 10 9 10M21 6l9 10-9 10M19 3l-6 26" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /></svg>
      {!compact && <span className="brand-name">DevLeague</span>}
    </Link>
  );
}
