import Stripe from 'stripe';

import { PRICING, type Unit } from '@/shared/const/properties.const';

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripeInstance) return stripeInstance;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured');
  }
  stripeInstance = new Stripe(key);
  return stripeInstance;
}

export async function createCheckoutSession(args: {
  unit: Unit;
  bookingId: string;
  amountUsd: number;
  nights: number;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; url: string | null }> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: args.successUrl,
    cancel_url: args.cancelUrl,
    client_reference_id: args.bookingId,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: PRICING.currency.toLowerCase(),
          unit_amount: args.amountUsd * 100,
          product_data: {
            name: `${args.unit.name} — ${args.nights} night(s)`,
            description: args.unit.blurb,
          },
        },
      },
    ],
    metadata: { bookingId: args.bookingId },
  });
  return { id: session.id, url: session.url };
}
