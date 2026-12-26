import { Anchor } from 'lucide-react';

export default function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="flex items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-500 shadow-lg shadow-brand-500/30">
          <Anchor className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">RollRecover</h1>
          <p className="text-sm text-slate-400">Cargo rollover recovery planner</p>
        </div>
      </div>
    </main>
  );
}