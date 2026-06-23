import { z } from 'zod';

export const CreateBookingSchema = z
  .object({
    unitSlug: z.string().min(1),
    checkIn: z.string().min(1),
    checkOut: z.string().min(1),
    guests: z.number().int().min(1).max(20),
    guestName: z.string().min(2).max(100),
    guestEmail: z.string().email(),
  })
  .refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
    message: 'Check-out must be after check-in',
    path: ['checkOut'],
  });

export type CreateBookingType = z.infer<typeof CreateBookingSchema>;
