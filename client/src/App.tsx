import { useState } from 'react';
import { Anchor } from 'lucide-react';
import AuthScreen from './features/auth/AuthScreen';
import type { User } from './types/api';

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-600/30">
            <Anchor className="size-4" />
          </span>
          <span className="font-semibold tracking-tight text-slate-900">RollRecover</span>
        </div>
        <span className="truncate text-sm text-slate-500">{user.email}</span>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Welcome, {user.name || user.email}
        </h2>
      </main>
    </div>
  );
}