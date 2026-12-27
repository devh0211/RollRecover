import type { ReactNode } from 'react';
import { HelpCircle } from 'lucide-react';

// Small, keyboard-reachable explanation for a technical term. Opens on hover
// or keyboard focus, so a first-time user can check a word without leaving the
// decision they are making.
export default function Hint({
  term,
  children,
  align = 'left',
}: {
  term: string;
  children: ReactNode;
  align?: 'left' | 'right';
}) {
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`What does “${term}” mean?`}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-muted hover:text-accent"
      >
        <HelpCircle size={12} aria-hidden="true" />
      </button>
      <span
        role="tooltip"
        className={`pointer-events-none absolute top-full z-[80] mt-1.5 hidden w-64 rounded-xl border border-line bg-white p-2.5 text-left text-[11px] font-normal normal-case leading-snug tracking-normal text-ink shadow-[0_18px_40px_-18px_rgba(21,23,28,0.35)] group-hover:block group-focus-within:block ${
          align === 'right' ? 'right-0' : 'left-0'
        }`}
      >
        <span className="font-semibold">{term}:</span> {children}
      </span>
    </span>
  );
}
