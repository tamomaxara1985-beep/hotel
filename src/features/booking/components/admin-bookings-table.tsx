import { BookingStatusBadge } from '@/features/booking/components/booking-status-badge';
import { type Booking } from '@/features/booking/types/booking.types';
import { Card, CardContent } from '@/shared/components/ui/card';
import { getUnitBySlug, PRICING } from '@/shared/const/properties.const';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export const AdminBookingsTable = ({ bookings }: { bookings: Booking[] }) => {
  if (bookings.length === 0) {
    return <p className="text-sm text-muted-foreground">No bookings yet.</p>;
  }

  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="p-4 font-medium">Unit</th>
              <th className="p-4 font-medium">Guest</th>
              <th className="p-4 font-medium">Dates</th>
              <th className="p-4 font-medium">Guests</th>
              <th className="p-4 font-medium">Total</th>
              <th className="p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id} className="border-b border-border last:border-0">
                <td className="p-4 font-medium">
                  {getUnitBySlug(booking.unitSlug)?.name ?? booking.unitSlug}
                </td>
                <td className="p-4">
                  <span className="block">{booking.guestName}</span>
                  <span className="block text-xs text-muted-foreground">{booking.guestEmail}</span>
                </td>
                <td className="p-4 text-muted-foreground">
                  {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
                </td>
                <td className="p-4">{booking.guests}</td>
                <td className="p-4">
                  {PRICING.symbol}
                  {booking.amountUsd}
                </td>
                <td className="p-4">
                  <BookingStatusBadge status={booking.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
};
