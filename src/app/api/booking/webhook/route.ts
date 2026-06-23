import { NextRequest, NextResponse } from 'next/server';

import { confirmBookingBySessionService } from '@/features/booking/service/booking.service';
import { getStripe } from '@/shared/lib/stripe';

export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'MISSING_SIGNATURE' }, { status: 400 });
  }

  const body = await req.text();

  try {
    const stripe = getStripe();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as { id: string };
      await confirmBookingBySessionService(session.id);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'WEBHOOK_ERROR' }, { status: 400 });
  }
}
