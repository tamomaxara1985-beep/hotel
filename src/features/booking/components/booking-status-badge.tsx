import { type BookingStatus } from '@/features/booking/types/booking.types';
import { cn } from '@/shared/lib/utils';

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-muted text-muted-foreground',
  paid: 'bg-primary/15 text-primary',
  cancelled: 'bg-destructive/15 text-destructive',
};

export const BookingStatusBadge = ({ status }: { status: BookingStatus }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold capitalize',
        STATUS_STYLES[status]
      )}
    >
      {status}
    </span>
  );
};
