import Stripe from 'stripe';

export const STRIPE_LOCKER_PRICE_CENTS = 50; // $0.50 USD

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2024-11-20.acacia' as any,
    })
  : null;

export interface CreateCheckoutParams {
  boxNumber: number;
  ownerName?: string;
  message?: string;
  ownerAvatar?: string;
  externalLink?: string;
  origin: string;
}

export async function createRealStripeCheckoutSession({
  boxNumber,
  ownerName = 'Explorer',
  message = '',
  ownerAvatar = '',
  externalLink = '',
  origin,
}: CreateCheckoutParams) {
  if (!stripe) {
    throw new Error('STRIPE_SECRET_KEY is not configured in .env.local');
  }

  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `One Buck Board - Box #${String(boxNumber).padStart(4, '0')}`,
            description: `Permanent $0.50 Cyberspace Square #${String(boxNumber).padStart(4, '0')}`,
            images: ownerAvatar.startsWith('http') ? [ownerAvatar] : undefined,
          },
          unit_amount: STRIPE_LOCKER_PRICE_CENTS, // 50 cents = $0.50 USD
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${origin}/?box=${boxNumber}&payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?box=${boxNumber}&payment=cancelled`,
    metadata: {
      boxNumber: String(boxNumber),
      ownerName,
      message,
      ownerAvatar,
      externalLink,
    },
  });

  return { url: session.url, sessionId: session.id };
}
