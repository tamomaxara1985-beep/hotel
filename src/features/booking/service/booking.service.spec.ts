import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/features/booking/repository/booking.repository', () => ({
  bookingRepository: {
    create: vi.fn(),
    findAll: vi.fn(),
    findOverlapping: vi.fn(),
    updateStatusBySession: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

vi.mock('@/shared/lib/stripe', () => ({
  createCheckoutSession: vi.fn(),
}));

import { bookingRepository } from '@/features/booking/repository/booking.repository';
import { createCheckoutSession } from '@/shared/lib/stripe';

import {
  nightsBetween,
  createBookingService,
  confirmBookingBySessionService,
} from './booking.service';

const mockRepo = vi.mocked(bookingRepository);
const mockCheckout = vi.mocked(createCheckoutSession);

const input = {
  unitSlug: 'pine-cottage',
  checkIn: '2026-07-01',
  checkOut: '2026-07-04',
  guests: 2,
  guestName: 'Jane Doe',
  guestEmail: 'jane@example.com',
};

describe('nightsBetween', () => {
  it('counts whole nights between dates', () => {
    expect(nightsBetween('2026-07-01', '2026-07-04')).toBe(3);
  });
});

describe('createBookingService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 404 for an unknown unit', async () => {
    const result = await createBookingService({ ...input, unitSlug: 'nope' }, 'http://localhost:3000');
    expect(result.status).toBe(404);
    expect(result.data).toEqual({ error: 'UNIT_NOT_FOUND' });
  });

  it('returns 400 when guests exceed unit max', async () => {
    const result = await createBookingService({ ...input, guests: 10 }, 'http://localhost:3000');
    expect(result.status).toBe(400);
    expect(result.data).toEqual({ error: 'GUESTS_EXCEEDED' });
  });

  it('returns 409 when dates overlap an existing booking', async () => {
    mockRepo.findOverlapping.mockResolvedValueOnce([{ _id: 'x' }] as never);
    const result = await createBookingService(input, 'http://localhost:3000');
    expect(result.status).toBe(409);
    expect(result.data).toEqual({ error: 'UNAVAILABLE' });
  });

  it('creates a pending booking and returns the stripe url', async () => {
    mockRepo.findOverlapping.mockResolvedValueOnce([]);
    mockRepo.create.mockResolvedValueOnce('booking1');
    mockCheckout.mockResolvedValueOnce({ id: 'sess_1', url: 'https://stripe.test/pay' });
    mockRepo.updateStatus.mockResolvedValueOnce(true);

    const result = await createBookingService(input, 'http://localhost:3000');

    expect(mockRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ unitSlug: 'pine-cottage', amountUsd: 360, status: 'pending' })
    );
    expect(mockRepo.updateStatus).toHaveBeenCalledWith('booking1', 'pending', 'sess_1');
    expect(result.status).toBe(200);
    expect(result.data).toEqual({ url: 'https://stripe.test/pay' });
  });
});

describe('confirmBookingBySessionService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns updated: true when the session matches a booking', async () => {
    mockRepo.updateStatusBySession.mockResolvedValueOnce(true);
    const result = await confirmBookingBySessionService('sess_abc');
    expect(result).toEqual({ data: { updated: true }, status: 200 });
  });

  it('returns updated: false when no booking matches the session', async () => {
    mockRepo.updateStatusBySession.mockResolvedValueOnce(false);
    const result = await confirmBookingBySessionService('sess_unknown');
    expect(result).toEqual({ data: { updated: false }, status: 200 });
  });
});
