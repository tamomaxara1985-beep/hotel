import { BookingsDashboard } from '@/features/booking/components/bookings-dashboard';
import { listBookingsService } from '@/features/booking/service/booking.service';

export default async function DashboardPage() {
  const { data } = await listBookingsService();
  const bookings = 'bookings' in data ? data.bookings : [];
  return <BookingsDashboard bookings={bookings} />;
}
