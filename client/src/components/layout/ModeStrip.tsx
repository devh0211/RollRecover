import { RotateCcw } from 'lucide-react';

// Always visible: which mode is active, what it means in one line, and the
// demo-only reset control.
export default function ModeStrip({ resetting, onReset }: { resetting: boolean; onReset: () => void }) {
  return (
    <aside aria-label="Data mode" className="border-b border-amber/25 bg-amber-soft/60 text-[11px] text-amber">
      <div className="mx-auto flex max-w-310 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-5 py-2 sm:px-8">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="rounded-full bg-amber-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber">
            Demo mode
          </span>
          <span className="font-medium text-ink">
            Synthetic data. Use it to learn the flow — nothing here is a real booking.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-muted">
          <button
            type="button"
            onClick={onReset}
            disabled={resetting}
            title="Demo only: reloads the synthetic demo bookings and sailings"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 font-medium ring-1 ring-line hover:text-ink disabled:opacity-50"
          >
            <RotateCcw size={11} className={resetting ? 'animate-spin' : ''} />
            Reset demo
            <span className="rounded-full bg-amber-soft px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-amber">
              Demo only
            </span>
          </button>
          <span className="hidden xl:inline">Units: weight in tonnes (t) · time in days · money in ₹</span>
        </div>
      </div>
    </aside>
  );
}