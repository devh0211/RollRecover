import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getMe, logout as apiLogout } from './api/auth.api';
import { getBoard } from './api/board.api';
import { clearSession, getToken } from './lib/storage';
import type { Area, Board, User } from './types/api';
import TopBar from './components/layout/TopBar';
import Footer from './components/layout/Footer';
import AuthScreen from './features/auth/AuthScreen';
import BookingsView from './features/bookings/BookingsView';

const AREAS: Area[] = ['bookings', 'recovery', 'fleet', 'insights'];

const PLACEHOLDER: Record<Exclude<Area, 'bookings'>, { title: string; text: string }> = {
  recovery: { title: 'Recovery', text: 'Rolled cargo and its recovery plans appear here after the loading cut-off.' },
  fleet: { title: 'Fleet', text: 'Ship capacity and transport-manager handovers appear here.' },
  insights: { title: 'Insights', text: 'The decision log and simulated results appear here.' },
};

function areaFromHash(): Area {
  const h = window.location.hash.replace('#', '');
  return (AREAS as string[]).includes(h) ? (h as Area) : 'bookings';
}

export default function App() {
  const [area, setArea] = useState<Area>(areaFromHash);
  const [user, setUser] = useState<User | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check existing session on first load.
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        if (!getToken()) return;
        const me = await getMe();
        if (!alive) return;
        if (me.user) setUser(me.user);
      } catch {
        /* show sign-in */
      } finally {
        if (alive) setAuthChecked(true);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // Load the board when there is a session or the user entered the demo.
  useEffect(() => {
    if (!user && !demoMode) return;
    let alive = true;

    (async () => {
      try {
        const b = await getBoard();
        if (!alive) return;
        setBoard(b);
        setError(null);
      } catch (e) {
        const err = e as Error & { status?: number };
        if (err?.status === 401) {
          clearSession();
          setUser(null);
          setDemoMode(false);
          setError('Session expired. Please sign in again.');
        } else if (alive) {
          setError(err?.message || 'Could not reach the server.');
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, [user, demoMode]);

  useEffect(() => {
    const onHash = () => setArea(areaFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((a: Area) => {
    const next = AREAS.includes(a) ? a : 'bookings';
    window.location.hash = next;
    setArea(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const logout = () => {
    apiLogout();
    clearSession();
    setUser(null);
    setBoard(null);
    setDemoMode(false);
    setError(null);
    setArea('bookings');
    window.location.hash = 'bookings';
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">Loading RollRecover…</div>
    );
  }

  if (!user && !demoMode) {
    return (
      <div className="flex min-h-screen flex-col">
        <AuthScreen onAuthed={setUser} onDemo={() => setDemoMode(true)} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar area={area} onArea={go} user={user} onLogout={logout} />

      {error && !board ? (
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
      ) : (
        <main id="main" className="flex-1">
          <motion.div
            key={area}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {!board ? (
              <div className="mx-auto max-w-lg px-6 py-24 text-center text-sm text-muted">Loading data…</div>
            ) : area === 'bookings' ? (
              <BookingsView board={board} />
            ) : (
              <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
                <div className="card p-8">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Next step</div>
                  <h1 className="font-display mt-1 text-[46px] leading-none">{PLACEHOLDER[area].title}</h1>
                  <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">{PLACEHOLDER[area].text}</p>
                </div>
              </div>
            )}
          </motion.div>
        </main>
      )}

      <Footer />
    </div>
  );
}