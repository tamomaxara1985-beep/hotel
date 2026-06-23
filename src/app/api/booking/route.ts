import { NextRequest, NextResponse } from 'next/server';

import {
  createBookingService,
  listBookingsService,
} from '@/features/booking/service/booking.service';
import { CreateBookingSchema } from '@/features/booking/validations/booking.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

export async function POST(req: NextRequest) {
  try {
    const validated = await validateBody(req, CreateBookingSchema);
    if (validated instanceof NextResponse) return validated;

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin;
    const { data, status } = await createBookingService(validated.data, baseUrl);
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role !== 'admin') {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    }

    const status = req.nextUrl.searchParams.get('status') ?? undefined;
    const { data, status: code } = await listBookingsService(status);
    return NextResponse.json(data, { status: code });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
