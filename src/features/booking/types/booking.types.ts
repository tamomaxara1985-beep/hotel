export type BookingStatus = 'pending' | 'paid' | 'cancelled';

export type Booking = {
  id: string;
  unitSlug: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  amountUsd: number;
  status: BookingStatus;
  stripeSessionId?: string;
  createdAt: string;
};
