import { BookingResult } from '@/features/booking/components/booking-result';

export default function BookingCancel() {
  return (
    <BookingResult
      title="Payment cancelled"
      message="No charge was made. You can pick your dates and try again whenever you are ready."
      ctaHref="/accommodations"
      ctaLabel="Back to stays"
    />
  );
}
