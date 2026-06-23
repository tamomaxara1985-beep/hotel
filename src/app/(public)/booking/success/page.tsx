import { BookingResult } from '@/features/booking/components/booking-result';

export default function BookingSuccess() {
  return (
    <BookingResult
      title="Booking confirmed"
      message="Thank you! Your payment was received and your stay is booked. A confirmation will follow by email."
      ctaHref="/"
      ctaLabel="Back to home"
    />
  );
}
