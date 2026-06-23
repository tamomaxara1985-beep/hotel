import { AdminBookingsTable } from '@/features/booking/components/admin-bookings-table';
import { type Booking } from '@/features/booking/types/booking.types';

export const BookingsDashboard = ({ bookings }: { bookings: Booking[] }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bookings</h1>
        <p className="mt-1 text-muted-foreground">
          All reservations across your cottages and camping ground.
        </p>
      </div>
      <AdminBookingsTable bookings={bookings} />
    </div>
  );
};
