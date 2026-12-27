import { useCallback, useEffect, useState } from 'react';
import { getMe, logout as apiLogout } from './api/auth.api';
import { clearSession, getToken } from './lib/storage';
import type { Area, User } from './types/api';
import TopBar from './components/layout/TopBar';
import Footer from './components/layout/Footer';
import AuthScreen from './features/auth/AuthScreen';

const AREAS: Area[] = ['bookings', 'recovery', 'fleet', 'insights'];

const PLACEHOLDER: Record<Area, { title: string; text: string }> = {
  bookings: { title: 'Bookings', text: 'The bookings board comes next.' },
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
    setDemoMode(false);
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
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
          <div className="card p-8">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              {area === 'bookings' ? 'Step 1 · Coordinator' : 'Next step'}
            </div>
            <h1 className="font-display mt-1 text-[46px] leading-none">{PLACEHOLDER[area].title}</h1>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">{PLACEHOLDER[area].text}</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}