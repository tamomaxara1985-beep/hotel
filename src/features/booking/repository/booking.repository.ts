import { BookingDocument, BookingModel } from '@/features/booking/schema/booking.schema';
import { mongo } from '@/shared/lib/mongo';

export const bookingRepository = {
  async create(
    data: Omit<BookingDocument, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    await mongo.connect();
    const doc = await BookingModel.create(data);
    return doc._id.toString();
  },

  async findById(id: string): Promise<BookingDocument | null> {
    await mongo.connect();
    return BookingModel.findById(id).lean<BookingDocument>().exec();
  },

  async findAll(status?: string): Promise<BookingDocument[]> {
    await mongo.connect();
    const filter = status ? { status } : {};
    return BookingModel.find(filter, null, { sort: { createdAt: -1 } })
      .lean<BookingDocument[]>()
      .exec();
  },

  async updateStatus(
    id: string,
    status: string,
    stripeSessionId?: string
  ): Promise<boolean> {
    await mongo.connect();
    const update: Record<string, unknown> = { status };
    if (stripeSessionId) update.stripeSessionId = stripeSessionId;
    const result = await BookingModel.findByIdAndUpdate(id, { $set: update });
    return result !== null;
  },

  async updateStatusBySession(
    stripeSessionId: string,
    status: string
  ): Promise<boolean> {
    await mongo.connect();
    const result = await BookingModel.updateOne(
      { stripeSessionId },
      { $set: { status } }
    );
    return result.matchedCount > 0;
  },

  async findOverlapping(
    unitSlug: string,
    checkIn: Date,
    checkOut: Date
  ): Promise<BookingDocument[]> {
    await mongo.connect();
    return BookingModel.find({
      unitSlug,
      status: { $in: ['pending', 'paid'] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    })
      .lean<BookingDocument[]>()
      .exec();
  },
};
