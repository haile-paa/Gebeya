// web/components/Status.js
import { Banknote, CircleCheck, CircleX, Hourglass, PackageCheck, Truck, Ban, ClipboardList } from 'lucide-react';
import { ORDER_STATUS, PAY_STATUS } from '@/lib/constants';

const ORDER_STYLE = {
  placed: ['border border-ink/30', ClipboardList],
  confirmed: ['bg-ink text-cream', CircleCheck],
  shipped: ['bg-ink text-cream', Truck],
  delivered: ['bg-ink text-cream', PackageCheck],
  cancelled: ['bg-cream-200 text-ink-600', Ban],
};

const PAY_STYLE = {
  cod: ['border border-ink/30', Banknote],
  pending_review: ['bg-burnt-100 text-burnt-600', Hourglass],
  accepted: ['bg-ink text-cream', CircleCheck],
  rejected: ['bg-burnt text-cream-50', CircleX],
  collected: ['bg-ink text-cream', CircleCheck],
};

function Chip({ style, label }) {
  const [cls, Icon] = style;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
    </span>
  );
}

export function OrderChip({ status }) {
  return <Chip style={ORDER_STYLE[status] || ORDER_STYLE.placed} label={ORDER_STATUS[status] || status} />;
}

export function PayChip({ status }) {
  return <Chip style={PAY_STYLE[status] || PAY_STYLE.cod} label={PAY_STATUS[status] || status} />;
}
