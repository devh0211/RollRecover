import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Board, Port, Shipment } from '../../../types/api';
import { shortDate } from '../../../utils/format';
import Hint from '../../../components/ui/Hint';
import StatusBadge from '../../../components/ui/StatusBadge';
import RolledBanner from './RolledBanner';
import CargoFile from './CargoFile';

type Filter = 'all' | 'cutoff' | 'rolled' | 'recovered' | 'confirmed' | 'cancelled';

// Bookings: every booking as a card. A card shows the facts a coordinator
// checks at a glance; the full story opens in a side drawer.
export default function BookingsView({ board }: { board: Board }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const portMap: Record<string, Port> = useMemo(
    () => Object.fromEntries(board.ports.map((p) => [p.code, p])),
    [board.ports]
  );

  const cutoffId = board.state?.cutoffSailingId ?? null;

  const sorted = useMemo(() => {
    const weight = (s: Shipment) => {
      if (s.status === 'rolled') return 0;
      if (s.status === 'recovered') return 1;
      if (s.sailingId === cutoffId) return 2;
      if (s.status === 'booked') return 3;
      if (s.status === 'confirmed') return 4;
      return 5;
    };

    return [...board.shipments].sort(
      (a, b) =>
        weight(a) - weight(b) ||
        Date.parse(a.sailing?.departure || '') - Date.parse(b.sailing?.departure || '')
    );
  }, [board.shipments, cutoffId]);

  const counts = {
    all: sorted.length,
    cutoff: sorted.filter((s) => s.sailingId === cutoffId).length,
    rolled: sorted.filter((s) => s.status === 'rolled').length,
    recovered: sorted.filter((s) => s.status === 'recovered').length,
    confirmed: sorted.filter((s) => s.status === 'confirmed').length,
    cancelled: sorted.filter((s) => s.status === 'cancelled').length,
  };

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'cutoff', label: 'At cut-off', count: counts.cutoff },
    { id: 'rolled', label: 'Rolled', count: counts.rolled },
    { id: 'recovered', label: 'Plan sent', count: counts.recovered },
    { id: 'confirmed', label: 'Confirmed', count: counts.confirmed },
    { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
  ];

  const visible = sorted.filter((s) => {
    if (filter === 'all') return true;
    if (filter === 'cutoff') return s.sailingId === cutoffId;
    return s.status === filter;
  });

  const rolled = sorted.filter((s) => s.status === 'rolled');
  const openShipment = openId ? board.shipments.find((s) => s.id === openId) || null : null;

  return (
    <div className="mx-auto max-w-310 px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap items-end justify-between gap-5"
      >
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Step 1 · Coordinator</div>
          <h1 className="font-display mt-1 text-[46px] leading-none sm:text-[54px]">Bookings</h1>
          <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
            Find the sailing at risk and run the loading cut-off. Every booking is a card below: click one for its
            cargo file, or open a rolled booking to choose its plan in Recovery.
          </p>
        </div>
      </motion.div>

      <RolledBanner rolled={rolled} />

      {sorted.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <div className="font-display text-4xl">No bookings yet</div>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Use Reset demo in the strip above to load the sample bookings and sailings.
          </p>
        </div>
      ) : (
        <section className="mt-8" aria-label="Live bookings">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Live bookings · {visible.length} of {sorted.length}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                <span className="font-medium text-ink">Plan sent</span> means the plan is with the transport manager.{' '}
                <span className="font-medium text-ink">Confirmed on board</span> means the manager accepted it.{' '}
                <Hint term="Rolled">
                  A booking that did not fit on its ship at cut-off. It moves to a later sailing, chosen in Recovery.
                </Hint>
              </p>
            </div>
            <div
              role="group"
              aria-label="Filter bookings by status"
              className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-2xl border border-line bg-white p-1.5"
            >
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                    filter === f.id ? 'bg-ink text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {f.label}
                  <span className={`text-[10px] tabular-nums ${filter === f.id ? 'text-white/70' : 'text-muted'}`}>
                    {f.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-6 text-center text-[12px] text-muted">
              No bookings match this filter.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((s) => (
                <BookingCard key={s.id} shipment={s} ports={portMap} onOpen={() => setOpenId(s.id)} />
              ))}
            </div>
          )}
        </section>
      )}

      {openShipment && <CargoFile shipment={openShipment} ports={portMap} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function BookingCard({
  shipment: s,
  ports,
  onOpen,
}: {
  shipment: Shipment;
  ports: Record<string, Port>;
  onOpen: () => void;
}) {
  const isRolled = s.status === 'rolled';

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`card group flex h-full w-full flex-col p-5 text-left transition hover:border-accent ${
        isRolled ? 'border-[#f2d8c6] bg-linear-to-br from-[#fffdf9] to-[#fff4ee]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{s.bookingId}</div>
          <div className="mt-0.5 truncate text-[12px] font-medium">{s.sailing?.vessel || s.sailingId}</div>
        </div>
        <StatusBadge status={s.status} />
      </div>

      <div className="mt-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-[26px] leading-none">{s.origin}</span>
          <div className="relative h-px flex-1 bg-line" aria-hidden="true">
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface px-1.5 text-muted">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 15l2-6h8l3 4h4l1 2-10 3-8-3z" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <span className="font-display text-[26px] leading-none">{s.destination}</span>
        </div>
        <div className="mt-1 flex justify-between gap-2 text-[11px] text-muted">
          <span className="truncate">{ports[s.origin]?.name || s.origin}</span>
          <span className="truncate">{ports[s.destination]?.name || s.destination}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="rounded-full bg-paper px-2.5 py-1 font-medium text-ink">
          {s.cargoTonnes} t · {s.cargoType}
        </span>
        {s.priority !== 'standard' && (
          <span
            className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${
              s.priority === 'critical' ? 'bg-red-soft text-red' : 'bg-amber-soft text-amber'
            }`}
          >
            {s.priority}
          </span>
        )}
      </div>

      <div className="mt-3 rounded-2xl bg-paper px-3.5 py-2.5">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Booked sailing</div>
        <div className="mt-0.5 truncate text-[13px] font-medium">{s.sailing?.vessel || s.sailingId}</div>
        <div className="text-[11px] text-muted">
          {shortDate(s.sailing?.departure)} → {shortDate(s.sailing?.arrival)}
        </div>
      </div>

      {isRolled && (
        <div className="mt-3 rounded-2xl border border-accent/25 bg-accent-soft/70 px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-ink">Left behind at cut-off</div>
          <div className="mt-0.5 text-[11px] text-muted">Open its cargo file to review the booking</div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[12px] font-medium text-muted group-hover:text-accent">
        <span>Open cargo file</span>
        <ArrowRight size={14} className="shrink-0" />
      </div>
    </button>
  );
}