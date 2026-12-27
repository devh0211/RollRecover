import { useEffect, useState } from 'react';
import { getMe, logout as apiLogout } from './api/auth.api';
import { clearSession, getToken } from './lib/storage';
import type { User } from './types/api';
import AuthScreen from './features/auth/AuthScreen';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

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

  const logout = () => {
    apiLogout();
    clearSession();
    setUser(null);
    setDemoMode(false);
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
    <main className="mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-5 py-10 sm:px-8 sm:py-16">
      <div className="card p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              {user ? 'Signed in' : 'Demo mode'}
            </div>
            <h1 className="font-display mt-1 text-[42px] leading-none">
              {user ? `Welcome, ${user.name || user.email}` : 'Exploring the demo'}
            </h1>
            <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-muted">
              The app shell and the bookings board come next.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-white/70 px-3 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            {user ? 'Sign out' : 'Sign in'}
          </button>
        </div>
      </div>
    </main>
  );
}