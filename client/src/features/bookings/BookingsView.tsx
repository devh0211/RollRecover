import { motion } from 'framer-motion';
import type { Board, Port, Shipment } from '../../types/api';
import { shortDate } from '../../lib/format';

export default function BookingsView({ board }: { board: Board }) {
  const portMap: Record<string, Port> = Object.fromEntries(board.ports.map((p) => [p.code, p]));
  const shipments = board.shipments;

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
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

      {shipments.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <div className="font-display text-4xl">No bookings yet</div>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Use Reset demo in the strip above to load the sample bookings and sailings.
          </p>
        </div>
      ) : (
        <section className="mt-8" aria-label="Live bookings">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Live bookings · {shipments.length}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {shipments.map((s) => (
              <BookingCard key={s.id} shipment={s} ports={portMap} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function BookingCard({ shipment: s, ports }: { shipment: Shipment; ports: Record<string, Port> }) {
  return (
    <div className="card flex h-full w-full flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{s.bookingId}</div>
          <div className="mt-0.5 truncate text-[12px] font-medium">{s.sailing?.vessel || s.sailingId}</div>
        </div>
        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
          {s.status}
        </span>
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
    </div>
  );
}