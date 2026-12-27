const STATUS_LABEL: Record<string, string> = {
  booked: 'Booked',
  rolled: 'Rolled',
  recovered: 'Plan sent',
  confirmed: 'Confirmed on board',
  cancelled: 'Cancelled',
  in_transit: 'In transit',
  delivered: 'Delivered',
};

const STATUS_STYLE: Record<string, string> = {
  booked: 'bg-paper text-muted',
  rolled: 'bg-amber-soft text-amber',
  recovered: 'bg-accent-soft text-accent',
  confirmed: 'bg-green-soft text-green',
  cancelled: 'bg-paper text-muted line-through',
  in_transit: 'bg-green-soft text-green',
  delivered: 'bg-green-soft text-green',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
        STATUS_STYLE[status] || 'bg-paper text-muted'
      }`}
    >
      {STATUS_LABEL[status] || status}
    </span>
  );
}
