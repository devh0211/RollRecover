import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import type { Area, User } from '../../types/api';

const STEPS: { id: Area; n: number; label: string; hint: string }[] = [
  { id: 'bookings', n: 1, label: 'Bookings', hint: 'Find the sailing at risk, run the loading cut-off, and look up any booking' },
  { id: 'recovery', n: 2, label: 'Recovery', hint: 'Choose a plan for rolled cargo, confirm it, and hand it over' },
  { id: 'fleet', n: 3, label: 'Fleet', hint: 'Confirm handovers, check ship capacity and the map' },
  { id: 'insights', n: 4, label: 'Insights', hint: 'Decision log, simulated results and the evidence' },
];

function LogoMark() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-accent">
      <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
        <path
          d="M6 21c3.2-1 5.4-4.2 6.4-8.4 1 3.1 3 5.2 6 4.3 2.2-.7 4-2.7 5.8-4.6"
          stroke="white"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export default function TopBar({
  area,
  onArea,
  user,
  onLogout,
  badges = {},
}: {
  area: Area;
  onArea: (a: Area) => void;
  user: User | null;
  onLogout: () => void;
  badges?: Partial<Record<Area, number>>;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <LogoMark />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">RollRecover</span>
          <span className="hidden rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted ring-1 ring-line sm:inline">
            v5
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              title={`${user.email} · sign out`}
              aria-label={`Sign out ${user.email}`}
              className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/70 px-2.5 text-[11px] font-medium text-muted transition-colors hover:text-ink sm:px-3"
            >
              <LogOut size={13} />
              <span className="hidden max-w-[120px] truncate md:inline">{user.email}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className="flex h-9 items-center rounded-full border border-line bg-white/70 px-3 text-[11px] font-medium text-muted transition-colors hover:text-ink"
            >
              Sign in
            </button>
          )}
        </div>

        <nav
          aria-label="Workflow: 1 Bookings, 2 Recovery, 3 Fleet, 4 Insights"
          className="no-scrollbar order-3 flex w-full items-center justify-start gap-1 overflow-x-auto rounded-full border border-line bg-white/70 p-1 sm:w-auto sm:justify-center"
        >
          {STEPS.map((item, i) => {
            const active = area === item.id;
            const count = badges[item.id] || 0;
            return (
              <div key={item.id} className="flex shrink-0 items-center">
                {i > 0 && (
                  <span className="px-1 text-[10px] text-muted/60" aria-hidden="true">
                    →
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onArea(item.id)}
                  aria-current={active ? 'page' : undefined}
                  title={`Step ${item.n} · ${item.label}: ${item.hint}`}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors sm:px-3 ${
                    active ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(21,23,28,0.18)] ring-1 ring-line"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span
                    className={`relative flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-semibold ${
                      active ? 'bg-accent text-white' : 'bg-paper text-muted ring-1 ring-line'
                    }`}
                    aria-hidden="true"
                  >
                    {item.n}
                  </span>
                  <span className="relative">{item.label}</span>
                  {count > 0 && (
                    <span
                      className={`relative rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                        item.id === 'fleet' ? 'bg-accent-soft text-accent' : 'bg-amber-soft text-amber'
                      }`}
                    >
                      {count}
                      <span className="sr-only">{item.id === 'recovery' ? ' rolled' : ' waiting'}</span>
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
