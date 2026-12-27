import { useEffect, useState } from 'react';
import { getBoard } from './features/board';
import { clearSession, getToken } from './lib/storage';
import { useHashRoute } from './hooks/useHashRoute';
import type { Area, Board, User } from './types/api';
import { AuthScreen, getMe, logout as apiLogout } from './features/auth';
import AppShell from './layouts/AppShell';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  const { area, go } = useHashRoute();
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

  const logout = () => {
    apiLogout();
    clearSession();
    setUser(null);
    setBoard(null);
    setDemoMode(false);
    setError(null);
    go('bookings');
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

  const cutoffReady = !!board && !!board.state && board.vessels.some((v) => v.id === board.state?.cutoffSailingId);
  const rolledCount = board ? board.shipments.filter((s) => s.status === 'rolled').length : 0;
  const pendingRequests = board
    ? board.requests.filter((r) => ['pending', 'changes_requested'].includes(r.status)).length
    : 0;
  const badges: Partial<Record<Area, number>> = {
    bookings: cutoffReady && !board?.state?.cutoffDone ? 1 : 0,
    recovery: rolledCount,
    fleet: pendingRequests,
  };

  return (
    <AppShell area={area} onArea={go} user={user} onLogout={logout} badges={badges}>
      <AppRoutes area={area} board={board} error={error} />
    </AppShell>
  );
}
