import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/shared/lib/mongo', () => ({
  mongo: { connect: vi.fn() },
}));

vi.mock('@/features/booking/schema/booking.schema', () => ({
  BookingModel: {
    create: vi.fn(),
    findById: vi.fn(),
    find: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
}));

import { BookingModel } from '@/features/booking/schema/booking.schema';
import { mongo } from '@/shared/lib/mongo';

import { bookingRepository } from './booking.repository';

const mockMongo = vi.mocked(mongo);
const mockModel = vi.mocked(BookingModel);

function makeLeanQuery<T>(result: T) {
  return { lean: () => ({ exec: () => Promise.resolve(result) }) };
}

describe('bookingRepository', () => {
  beforeEach(() => vi.clearAllMocks());

  it('create connects and returns id string', async () => {
    (mockModel.create as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      _id: { toString: () => 'abc123' },
    });
    const id = await bookingRepository.create({
      unitSlug: 'pine-cottage',
      checkIn: new Date('2026-07-01'),
      checkOut: new Date('2026-07-04'),
      guests: 2,
      guestName: 'Jane',
      guestEmail: 'jane@example.com',
      amountUsd: 360,
      status: 'pending',
    } as never);
    expect(mockMongo.connect).toHaveBeenCalled();
    expect(id).toBe('abc123');
  });

  it('findOverlapping queries active bookings that overlap the range', async () => {
    (mockModel.find as ReturnType<typeof vi.fn>).mockReturnValueOnce(makeLeanQuery([]));
    await bookingRepository.findOverlapping(
      'pine-cottage',
      new Date('2026-07-01'),
      new Date('2026-07-04')
    );
    expect(mockMongo.connect).toHaveBeenCalled();
    const query = (mockModel.find as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(query.unitSlug).toBe('pine-cottage');
    expect(query.status).toEqual({ $in: ['pending', 'paid'] });
    expect(query.checkIn).toEqual({ $lt: new Date('2026-07-04') });
    expect(query.checkOut).toEqual({ $gt: new Date('2026-07-01') });
  });

  it('updateStatusBySession updates the matching booking', async () => {
    (mockModel.updateOne as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ matchedCount: 1 });
    const ok = await bookingRepository.updateStatusBySession('sess_1', 'paid');
    expect(ok).toBe(true);
  });
});
