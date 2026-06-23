import { describe, it, expect } from 'vitest';

import { CreateBookingSchema } from './booking.validation';

const valid = {
  unitSlug: 'pine-cottage',
  checkIn: '2026-07-01',
  checkOut: '2026-07-04',
  guests: 2,
  guestName: 'Jane Doe',
  guestEmail: 'jane@example.com',
};

describe('CreateBookingSchema', () => {
  it('accepts a valid booking', () => {
    expect(CreateBookingSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects when checkout is not after checkin', () => {
    const result = CreateBookingSchema.safeParse({ ...valid, checkOut: '2026-07-01' });
    expect(result.success).toBe(false);
  });

  it('rejects guests below 1', () => {
    expect(CreateBookingSchema.safeParse({ ...valid, guests: 0 }).success).toBe(false);
  });

  it('rejects a bad email', () => {
    expect(CreateBookingSchema.safeParse({ ...valid, guestEmail: 'nope' }).success).toBe(false);
  });

  it('rejects a missing unit slug', () => {
    expect(CreateBookingSchema.safeParse({ ...valid, unitSlug: '' }).success).toBe(false);
  });
});
