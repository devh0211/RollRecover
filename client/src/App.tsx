import { useCallback, useEffect, useRef, useState } from 'react';
import { getBoard, resetDemo } from './features/board';
import { clearSession, getToken } from './lib/storage';
import { useHashRoute } from './hooks/useHashRoute';
import type { Area, Board, User } from './types/api';
import { AuthScreen, getMe, logout as apiLogout } from './features/auth';
import ModeStrip from './components/layout/ModeStrip';
import Toast from './components/ui/Toast';
import type { ToastData, ToastKind } from './components/ui/Toast';
import AppShell from './layouts/AppShell';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  const { area, go } = useHashRoute();
  const [user, setUser] = useState<User | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [resetting, setResetting] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const refreshInFlight = useRef<Promise<void> | null>(null);

  const notify = useCallback((kind: ToastKind, text: string) => {
    setToast({ id: Date.now(), kind, text });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5600);
  }, []);

  // One board refresh at a time. A caller that asks while a refresh is already
  // running waits for that same request, so `await refresh()` always means the
  // board has been updated before the next step runs.
  const refresh = useCallback(async () => {
    if (refreshInFlight.current) return refreshInFlight.current;

    const run = (async () => {
      try {
        const b = await getBoard();
        setBoard(b);
        setError(null);
      } catch (e) {
        const err = e as Error & { status?: number };
        if (err?.status === 401) {
          clearSession();
          setUser(null);
          setDemoMode(false);
          setError('Session expired. Please sign in again.');
        } else {
          setError(err?.message || 'Could not reach the server.');
        }
      } finally {
        refreshInFlight.current = null;
      }
    })();

    refreshInFlight.current = run;
    return run;
  }, []);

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

  useEffect(() => {
    if (user || demoMode) refresh();
  }, [user, demoMode, refresh]);

  const onAuthed = (u: User) => {
    setUser(u);
    setDemoMode(false);
    go('bookings');
  };

  const logout = () => {
    apiLogout();
    clearSession();
    setUser(null);
    setBoard(null);
    setDemoMode(false);
    setError(null);
    go('bookings');
  };

  const reset = async () => {
    setResetting(true);
    try {
      const b = await resetDemo();
      setBoard(b);
      notify('info', 'Demo data reset. The loading cut-off is ready to run again.');
    } catch (e) {
      notify('error', (e as Error)?.message || 'Reset failed.');
    } finally {
      setResetting(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">Loading RollRecover…</div>
    );
  }

  if (!user && !demoMode) {
    return (
      <div className="flex min-h-screen flex-col">
        <AuthScreen onAuthed={onAuthed} onDemo={() => setDemoMode(true)} />
        <Toast toast={toast} />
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
    <AppShell
      area={area}
      onArea={go}
      user={user}
      onLogout={logout}
      badges={badges}
      modeStrip={board ? <ModeStrip resetting={resetting} onReset={reset} /> : null}
    >
      <AppRoutes area={area} board={board} error={error} />
      <Toast toast={toast} />
    </AppShell>
  );
}