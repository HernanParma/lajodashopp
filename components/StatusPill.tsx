import { paymentLabel } from '@/lib/format';

const tones: Record<string, string> = {
  approved: 'bg-emerald-400/15 text-emerald-200',
  pending: 'bg-amber-300/15 text-amber-100',
  in_process: 'bg-sky-300/15 text-sky-100',
  rejected: 'bg-rose-400/15 text-rose-100',
  refunded: 'bg-violet-300/15 text-violet-100',
  cancelled: 'bg-white/10 text-white/55',
};

export function StatusPill({
  status,
  createdAt,
  paymentMethod,
}: {
  status: string;
  createdAt?: string;
  paymentMethod?: string;
}) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tones[status] || tones.cancelled}`}>
      {paymentLabel(status, createdAt, paymentMethod)}
    </span>
  );
}
