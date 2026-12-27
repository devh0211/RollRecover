import { useState } from 'react';
import type { User } from './types/api';
import AuthScreen from './features/auth/AuthScreen';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [demoMode, setDemoMode] = useState(false);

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
    </main>
  );
}