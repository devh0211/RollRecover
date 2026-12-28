import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Port, Shipment } from '../../../types/api';
import { days, formatINR, longDate, shortDate } from '../../../utils/format';
import StatusBadge from '../../../components/ui/StatusBadge';

export default function CargoFile({
  shipment: s,
  ports,
  onClose,
}: {
  shipment: Shipment;
  ports: Record<string, Port>;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Cargo file ${s.bookingId}`}
    >
      <button
        type="button"
        aria-label="Close cargo file"
        className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <motion.aside
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-full w-full max-w-130 flex-col overflow-y-auto bg-paper p-6 shadow-[-24px_0_60px_-30px_rgba(21,23,28,0.35)] sm:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Cargo file</div>
            <h2 className="font-display mt-1 text-[36px] leading-none">{s.bookingId}</h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <StatusBadge status={s.status} />
              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted ring-1 ring-line">
                {s.priority} priority
              </span>
              {s.rollCount > 0 && (
                <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-muted ring-1 ring-line">
                  rolled {s.rollCount}×
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cargo file"
            title="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-muted hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>

        {s.status === 'rolled' && (
          <div className="mt-5 rounded-2xl border border-accent/25 bg-accent-soft/70 p-4">
            <div className="text-[12px] font-semibold text-ink">This cargo needs a plan</div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              It was rolled at cut-off. It moves to a later sailing, chosen in Recovery, before it goes to the
              transport manager.
            </p>
          </div>
        )}

        <section className="card-flat mt-4 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Shipment</div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[12px]">
            <div>
              <dt className="text-[10px] uppercase tracking-widest text-muted">From</dt>
              <dd className="mt-0.5 font-medium">
                {ports[s.origin]?.name || s.origin} ({s.origin})
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-widest text-muted">To</dt>
              <dd className="mt-0.5 font-medium">
                {ports[s.destination]?.name || s.destination} ({s.destination})
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-widest text-muted">Cargo</dt>
              <dd className="mt-0.5 font-medium">
                {s.cargoTonnes} t · {s.cargoType}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-widest text-muted">Cut-off</dt>
              <dd className="mt-0.5 font-medium">{longDate(s.cutOff)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[10px] uppercase tracking-widest text-muted">Booked sailing</dt>
              <dd className="mt-0.5 font-medium">
                {s.sailing?.vessel || s.sailingId}
                {s.sailing ? ` · ${shortDate(s.sailing.departure)} → ${shortDate(s.sailing.arrival)}` : ''}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card-flat mt-4 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Cost numbers in use</div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Delay cost</dt>
              <dd className="font-medium">{formatINR(s.delayCostPerDay)}/day</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Freight</dt>
              <dd className="font-medium">{formatINR(s.freightPerTonne)}/t</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Storage</dt>
              <dd className="font-medium">{formatINR(s.storagePerDay)}/day</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">SLA grace</dt>
              <dd className="font-medium">{days(s.slaGraceDays)}</dd>
            </div>
          </dl>
        </section>
      </motion.aside>
    </div>
  );
}
