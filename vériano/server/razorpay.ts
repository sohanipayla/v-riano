import crypto from 'crypto';

export interface RazorpayConfigStatus {
  liveConfigured: boolean;
  keyId: string | null;
}

export function getRazorpayConfig(): RazorpayConfigStatus {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  return {
    liveConfigured: Boolean(keyId && keySecret),
    keyId: keyId || null,
  };
}

export async function createRazorpayOrder(amountPaise: number, receipt: string) {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

  if (keyId && keySecret) {
    const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        payment_capture: 1,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Razorpay order creation failed: ${errText}`);
    }

    const rzpOrder = (await response.json()) as {
      id: string;
      amount: number;
      currency: string;
      receipt: string;
    };

    return {
      mode: 'live' as const,
      keyId,
      razorpayOrderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      currency: rzpOrder.currency,
    };
  }

  // Sandbox mode when RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not yet configured in environment
  const sandboxOrderId = `order_rzp_test_${crypto.randomBytes(8).toString('hex')}`;
  return {
    mode: 'sandbox' as const,
    keyId: 'rzp_test_sandbox',
    razorpayOrderId: sandboxOrderId,
    amountPaise,
    currency: 'INR',
  };
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  mode: 'live' | 'sandbox'
): boolean {
  if (mode === 'live') {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    if (!keySecret) return false;
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
    const bufA = Buffer.from(expected, 'utf8');
    const bufB = Buffer.from(razorpaySignature, 'utf8');
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  }
  return razorpaySignature === 'sandbox_verified_payment';
}
