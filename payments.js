import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';
export const MEMBERSHIP_TIERS = {
    monthly: {
        tier: 'monthly',
        name: 'Nari Vita Monthly Care',
        amountInr: 799,
        durationDays: 30,
        perks: [
            'Unlimited women-only 11 AM–3 PM gym slots',
            '2 At-Home Period Micro-Gym guide visits/month',
            '24/7 Vita AI Hindi + English PCOD coaching',
        ],
    },
    yearly: {
        tier: 'yearly',
        name: 'Nari Vita Yearly Harmony',
        amountInr: 6999,
        durationDays: 365,
        perks: [
            'Unlimited women-only 11 AM–3 PM gym slots all year',
            '24 At-Home Period Micro-Gym guide visits/year',
            'Priority SOS pharmacy delivery coordination',
            'Quarterly PCOD nutritionist diet plan refresh',
        ],
    },
};
export function isRazorpayConfigured() {
    return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
}
export async function createPaymentOrder(params) {
    const amountPaise = params.amountInr * 100;
    if (isRazorpayConfigured()) {
        const instance = new Razorpay({
            key_id: env.RAZORPAY_KEY_ID,
            key_secret: env.RAZORPAY_KEY_SECRET,
        });
        const order = await instance.orders.create({
            amount: amountPaise,
            currency: 'INR',
            receipt: params.receipt,
            notes: params.notes,
        });
        return {
            orderId: order.id,
            amountPaise,
            currency: 'INR',
            keyId: env.RAZORPAY_KEY_ID,
            mode: 'razorpay',
        };
    }
    return {
        orderId: `order_mock_${crypto.randomBytes(6).toString('hex')}`,
        amountPaise,
        currency: 'INR',
        keyId: 'rzp_test_mock',
        mode: 'mock',
    };
}
/**
 * Verifies Razorpay checkout signature (or mock signature when Razorpay is unconfigured in dev).
 */
export function verifyPaymentSignature(params) {
    if (!isRazorpayConfigured()) {
        return params.orderId.startsWith('order_mock_') && params.signature === 'mock_valid_signature';
    }
    const expected = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(`${params.orderId}|${params.paymentId}`)
        .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(params.signature, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}
/**
 * Verifies Razorpay webhook HMAC-SHA256 signature.
 */
export function verifyWebhookSignature(rawBody, signatureHeader) {
    const secret = env.RAZORPAY_WEBHOOK_SECRET || env.RAZORPAY_KEY_SECRET;
    if (!secret)
        return false;
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHeader, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}
//# sourceMappingURL=payments.js.map