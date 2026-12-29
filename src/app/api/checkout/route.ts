import { NextRequest, NextResponse } from 'next/server';
import { createRealStripeCheckoutSession } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { boxNumber, ownerName, message, ownerAvatar, externalLink } = body;

    if (!boxNumber || boxNumber < 1 || boxNumber > 10000) {
      return NextResponse.json({ error: 'Invalid box number' }, { status: 400 });
    }

    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const session = await createRealStripeCheckoutSession({
      boxNumber: parseInt(boxNumber, 10),
      ownerName: ownerName || 'Explorer',
      message: message || '',
      ownerAvatar: ownerAvatar || '',
      externalLink: externalLink || '',
      origin,
    });

    return NextResponse.json({ url: session.url, sessionId: session.sessionId });
  } catch (error: any) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create Stripe checkout session' },
      { status: 500 }
    );
  }
}
