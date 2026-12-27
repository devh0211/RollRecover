export const formatINR = (n: number) =>
  '₹' + new Intl.NumberFormat('en-IN').format(Math.round(Number(n) || 0));

export const formatCompactINR = (n: number) => {
  const v = Number(n) || 0;
  const a = Math.abs(v);
  if (a >= 1e7) return '₹' + (v / 1e7).toFixed(2) + ' Cr';
  if (a >= 1e5) return '₹' + (v / 1e5).toFixed(2) + ' L';
  if (a >= 1e3) return '₹' + (v / 1e3).toFixed(1) + 'k';
  return '₹' + Math.round(v);
};

export const num = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(Number(n) || 0));

export const shortDate = (iso?: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export const longDate = (iso?: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const hoursUntil = (iso?: string | null) => {
  if (!iso) return 0;
  const ms = Date.parse(iso) - Date.now();
  if (ms <= 0) return 0;
  return Math.max(1, Math.round(ms / 3_600_000));
};

export const arrivalDeltaText = (delta: number) => {
  const d = Math.round(delta || 0);
  if (d === 0) return 'Same arrival';
  return d > 0 ? `+${d} day${d === 1 ? '' : 's'} later` : `${Math.abs(d)} day${Math.abs(d) === 1 ? '' : 's'} earlier`;
};

export const pct1 = (n: number) => `${(Number(n) || 0).toFixed(1)}%`;

// One unit style everywhere: weight in metric tonnes (t), time in days.
export const tonnes = (n: number) => `${num(n)} t`;

export const days = (n: number) => {
  const v = Math.round(Number(n) || 0);
  return `${v} ${Math.abs(v) === 1 ? 'day' : 'days'}`;
};
