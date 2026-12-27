export default function Footer({ label }: { label?: string }) {
  const demo = !label || /demo|synthetic/i.test(label);
  return (
    <footer className="mt-auto border-t border-line/80">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-5 py-7 text-[11px] text-muted sm:px-8">
        <span>RollRecover v5 · React · Express · MongoDB · Node · GLPK (WASM)</span>
        <span className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 ring-1 ring-line">
            <span className={`h-1.5 w-1.5 rounded-full ${demo ? 'bg-amber' : 'bg-green'}`} />
            {label || 'Synthetic demo data'}
          </span>
        </span>
      </div>
    </footer>
  );
}
