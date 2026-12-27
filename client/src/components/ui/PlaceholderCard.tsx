// Temporary panel for an area whose feature arrives in a later commit.
export default function PlaceholderCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <div className="card p-8">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Next step</div>
        <h1 className="font-display mt-1 text-[46px] leading-none">{title}</h1>
        <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">{text}</p>
      </div>
    </div>
  );
}
