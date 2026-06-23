import { bookingRepository } from '@/features/booking/repository/booking.repository';
import { Booking } from '@/features/booking/types/booking.types';
import { CreateBookingType } from '@/features/booking/validations/booking.validation';
import { getUnitBySlug } from '@/shared/const/properties.const';
import { createCheckoutSession } from '@/shared/lib/stripe';
import { ServiceResult } from '@/shared/types/common';

const MS_PER_NIGHT = 1000 * 60 * 60 * 24;

export function nightsBetween(checkIn: string, checkOut: string): number {
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.round(diff / MS_PER_NIGHT);
}

export async function createBookingService(
  input: CreateBookingType,
  baseUrl: string
): Promise<ServiceResult<{ url: string }>> {
  const unit = getUnitBySlug(input.unitSlug);
  if (!unit) return { data: { error: 'UNIT_NOT_FOUND' }, status: 404 };

  if (input.guests > unit.maxGuests) {
    return { data: { error: 'GUESTS_EXCEEDED' }, status: 400 };
  }

  const checkIn = new Date(input.checkIn);
  const checkOut = new Date(input.checkOut);
  const overlapping = await bookingRepository.findOverlapping(
    input.unitSlug,
    checkIn,
    checkOut
  );
  if (overlapping.length > 0) {
    return { data: { error: 'UNAVAILABLE' }, status: 409 };
  }

  const nights = nightsBetween(input.checkIn, input.checkOut);
  const amountUsd = nights * unit.priceUsd;

  const bookingId = await bookingRepository.create({
    unitSlug: input.unitSlug,
    checkIn,
    checkOut,
    guests: input.guests,
    guestName: input.guestName,
    guestEmail: input.guestEmail,
    amountUsd,
    status: 'pending',
  } as never);

  try {
    const session = await createCheckoutSession({
      unit,
      bookingId,
      amountUsd,
      nights,
      successUrl: `${baseUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${baseUrl}/booking/cancel`,
    });

    await bookingRepository.updateStatus(bookingId, 'pending', session.id);

    if (!session.url) {
      return { data: { error: 'PAYMENT_INIT_FAILED' }, status: 502 };
    }

    return { data: { url: session.url }, status: 200 };
  } catch {
    return { data: { error: 'PAYMENT_INIT_FAILED' }, status: 502 };
  }
}

export async function listBookingsService(
  status?: string
): Promise<ServiceResult<{ bookings: Booking[] }>> {
  const docs = await bookingRepository.findAll(status);
  const bookings: Booking[] = docs.map((doc) => ({
    id: doc._id.toString(),
    unitSlug: doc.unitSlug,
    checkIn: new Date(doc.checkIn).toISOString(),
    checkOut: new Date(doc.checkOut).toISOString(),
    guests: doc.guests,
    guestName: doc.guestName,
    guestEmail: doc.guestEmail,
    amountUsd: doc.amountUsd,
    status: doc.status as Booking['status'],
    stripeSessionId: doc.stripeSessionId ?? undefined,
    createdAt: new Date((doc as { createdAt?: Date }).createdAt ?? Date.now()).toISOString(),
  }));
  return { data: { bookings }, status: 200 };
}

export async function confirmBookingBySessionService(
  stripeSessionId: string
): Promise<ServiceResult<{ updated: boolean }>> {
  const updated = await bookingRepository.updateStatusBySession(stripeSessionId, 'paid');
  return { data: { updated }, status: 200 };
}

export async function cancelBookingService(
  id: string
): Promise<ServiceResult<{ updated: boolean }>> {
  const updated = await bookingRepository.updateStatus(id, 'cancelled');
  return { data: { updated }, status: 200 };
}
