import { motion } from 'framer-motion';
import type { Area, Board } from '../types/api';
import BookingsPage from '../pages/BookingsPage';
import RecoveryPage from '../pages/RecoveryPage';
import FleetPage from '../pages/FleetPage';
import InsightsPage from '../pages/InsightsPage';

// One page per area. The area comes from the URL hash (see hooks/useHashRoute).
export default function AppRoutes({
  area,
  board,
  error,
}: {
  area: Area;
  board: Board | null;
  error: string | null;
}) {
  if (error && !board) {
    return (
      <main className="flex-1">
        <div className="mx-auto max-w-lg px-6 py-24 text-center">
          <div className="card p-8">
            <div className="font-display text-3xl">Server not reachable</div>
            <p className="mt-2 text-sm text-muted">
              {error}. Start the server with{' '}
              <code className="rounded bg-paper px-1.5 py-0.5">npm --prefix server start</code> and reload.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="flex-1">
      <motion.div
        key={area}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {!board ? (
          <div className="mx-auto max-w-lg px-6 py-24 text-center text-sm text-muted">Loading data…</div>
        ) : area === 'recovery' ? (
          <RecoveryPage />
        ) : area === 'fleet' ? (
          <FleetPage />
        ) : area === 'insights' ? (
          <InsightsPage />
        ) : (
          <BookingsPage board={board} />
        )}
      </motion.div>
    </main>
  );
}
