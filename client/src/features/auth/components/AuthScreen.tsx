import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { login, register } from '../api/auth.api';
import { saveSession } from '../../../lib/storage';
import type { User } from '../../../types/api';

type Props = {
  onAuthed: (user: User) => void;
  onDemo: () => void;
};

const inputClass =
  'mt-1.5 h-11 w-full rounded-2xl border border-line bg-white px-3.5 text-[13px] font-normal normal-case tracking-normal text-ink outline-none focus:border-accent';

// The first screen: one card for sign in or create account, and a card for
// the public demo. The same words as the polished app: own numbers, own files,
// own decisions.
export default function AuthScreen({ onAuthed, onDemo }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      if (mode === 'register') {
        await register({ email, password, name });
      }

      const out = await login(email, password);
      saveSession(out);
      onAuthed(out.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Rolled cargo recovery engine · v5 · synthetic evaluation, honest limits
        </div>
        <h1 className="font-display mt-5 max-w-[860px] text-[42px] leading-[1.0] sm:text-[64px]">
          Bring your own numbers, your own files and your own decisions.
        </h1>
        <p className="mt-5 max-w-[620px] text-[15px] leading-relaxed text-muted">
          Create an account for a private organisation workspace. Your bookings, sailings and plans stay in your
          organisation, and each organisation sees only its own data.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="card p-6 sm:p-7"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                mode === 'login' ? 'bg-ink text-white' : 'text-muted hover:text-ink'
              }`}
            >
              <LogIn size={13} /> Sign in
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                mode === 'register' ? 'bg-ink text-white' : 'text-muted hover:text-ink'
              }`}
            >
              <UserPlus size={13} /> Create account
            </button>
          </div>

          {mode === 'register' && (
            <label className="mt-5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Optional"
              />
            </label>
          )}

          <label className="mt-4 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@company.com"
            />
          </label>
          <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Password {mode === 'register' && <span className="normal-case tracking-normal">(at least 8 characters)</span>}
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </label>

          {error && <p className="mt-3 rounded-2xl bg-red-soft px-3.5 py-2.5 text-[12px] text-red">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-white transition hover:bg-accent/90 disabled:opacity-50"
          >
            {busy ? 'Working…' : mode === 'register' ? 'Create account' : 'Sign in'} <ArrowRight size={15} />
          </button>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Passwords are hashed with bcrypt. Sessions use signed tokens. Data in your organisation is separate from every other organisation.
          </p>
        </motion.form>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-4"
        >
          <div className="card p-6 sm:p-7">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber">
              Public demo · synthetic data only
            </div>
            <div className="font-display mt-1 text-[28px] leading-none">Look before you sign up</div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              The demo organisation is seeded with synthetic bookings and sailings. No real data is ever stored in
              the public demo.
            </p>
            <button
              type="button"
              onClick={onDemo}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-medium text-ink transition hover:border-accent hover:text-accent"
            >
              Explore the demo <ArrowRight size={15} />
            </button>
          </div>
          <div className="rounded-[24px] border border-line bg-white/60 p-5 text-[12px] leading-relaxed text-muted">
            <span className="font-medium text-ink">Data note:</span> your organisation's data is stored in your
            workspace database and only your organisation can see it. Each account starts with its own copy of the
            synthetic demo bookings and sailings.
          </div>
        </motion.div>
      </div>
    </div>
  );
}
