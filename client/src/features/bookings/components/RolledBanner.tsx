import { motion } from 'framer-motion';
import type { Shipment } from '../../../types/api';
import { num } from '../../../utils/format';
import Hint from '../../../components/ui/Hint';
import ShipHoldGraphic from './ShipHoldGraphic';

// Shown above the bookings when some cargo was rolled at cut-off.
export default function RolledBanner({ rolled }: { rolled: Shipment[] }) {
  if (rolled.length === 0) return null;

  const count = rolled.length;
  const rolledTonnes = rolled.reduce((sum, s) => sum + s.cargoTonnes, 0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="card mt-8 overflow-hidden p-6 sm:p-8"
      style={{
        background: 'linear-gradient(120deg, #fffdf9 0%, #fff6ee 55%, #fdeeee 100%)',
        borderColor: '#f2d8c6',
      }}
    >
      <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber">
            <span className="h-1.5 w-1.5 rounded-full bg-amber" />
            Loading cut-off
          </span>

          <h2 className="font-display mt-4 text-[34px] leading-[1.02] sm:text-[42px]">
            Some cargo did not make it on board.
          </h2>

          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            <span className="font-semibold text-ink">
              {count} shipment{count === 1 ? '' : 's'} · {num(rolledTonnes)} t
            </span>{' '}
            rolled{' '}
            <Hint term="Rolled">
              A booking that did not fit on its ship at cut-off. It moves to a later sailing, chosen in Recovery.
            </Hint>
            .
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {rolled.map((s, i) => (
              <motion.span
                key={s.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
                className="rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium text-ink ring-1 ring-[#f2d8c6]"
              >
                {s.bookingId}
              </motion.span>
            ))}
          </div>
        </div>

        <div className="w-full max-w-[280px] shrink-0">
          <ShipHoldGraphic rolled={count} />
        </div>
      </div>
    </motion.section>
  );
}
