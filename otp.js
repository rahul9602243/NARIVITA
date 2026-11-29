import { and, desc, eq, isNull } from 'drizzle-orm';
import { getDb } from '../db/index.js';
import { otpCodes } from '../db/schema.js';
import { generateNumericOtp, hashOtp, verifyOtpHash } from '../utils/crypto.js';
import { sendEmail, sendSms } from './notifications.js';
import { isProduction } from '../config/env.js';
export const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
export const OTP_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
export class OtpError extends Error {
    statusCode;
    code;
    retryAfterSeconds;
    constructor(statusCode, code, message, retryAfterSeconds) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.retryAfterSeconds = retryAfterSeconds;
    }
}
export async function issueOtp(params) {
    const db = getDb();
    const now = params.now ?? new Date();
    const normalizedTarget = params.target.trim().toLowerCase();
    // Check most recent OTP for cooldown or active lockout
    const [latest] = await db
        .select()
        .from(otpCodes)
        .where(and(eq(otpCodes.target, normalizedTarget), eq(otpCodes.channel, params.channel), eq(otpCodes.purpose, params.purpose)))
        .orderBy(desc(otpCodes.createdAt))
        .limit(1);
    if (latest?.lockedUntil && latest.lockedUntil.getTime() > now.getTime()) {
        const retryAfter = Math.ceil((latest.lockedUntil.getTime() - now.getTime()) / 1000);
        throw new OtpError(429, 'OTP_LOCKED', `Too many attempts. Please wait ${retryAfter}s before requesting a new code.`, retryAfter);
    }
    if (latest && !latest.consumedAt) {
        const elapsed = now.getTime() - latest.lastSentAt.getTime();
        if (elapsed < OTP_RESEND_COOLDOWN_MS) {
            const retryAfter = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
            throw new OtpError(429, 'OTP_COOLDOWN', `Please wait ${retryAfter}s before resending OTP.`, retryAfter);
        }
    }
    const code = generateNumericOtp(6);
    const codeHash = hashOtp(code, normalizedTarget);
    const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);
    await db.insert(otpCodes).values({
        userId: params.userId ?? null,
        target: normalizedTarget,
        channel: params.channel,
        purpose: params.purpose,
        codeHash,
        expiresAt,
        attempts: 0,
        maxAttempts: OTP_MAX_ATTEMPTS,
        lastSentAt: now,
    });
    if (params.channel === 'email') {
        await sendEmail({
            to: normalizedTarget,
            subject: 'Your Nari Vita verification code',
            text: `Your Nari Vita 6-digit verification code is ${code}. It expires in 10 minutes. Never share this code.`,
        });
    }
    else {
        await sendSms({
            phone: params.target.trim(),
            otpCode: code,
            message: `Your Nari Vita verification code is ${code}. Valid for 10 minutes.`,
        });
    }
    return {
        expiresAt,
        // Strictly omit OTP from return value in production
        ...(isProduction() ? {} : { devCode: code }),
    };
}
export async function verifyOtp(params) {
    const db = getDb();
    const now = params.now ?? new Date();
    const normalizedTarget = params.target.trim().toLowerCase();
    const [record] = await db
        .select()
        .from(otpCodes)
        .where(and(eq(otpCodes.target, normalizedTarget), eq(otpCodes.channel, params.channel), eq(otpCodes.purpose, params.purpose), isNull(otpCodes.consumedAt)))
        .orderBy(desc(otpCodes.createdAt))
        .limit(1);
    if (!record) {
        throw new OtpError(400, 'OTP_NOT_FOUND', 'No active OTP found. Please request a new code.');
    }
    if (record.lockedUntil && record.lockedUntil.getTime() > now.getTime()) {
        const retryAfter = Math.ceil((record.lockedUntil.getTime() - now.getTime()) / 1000);
        throw new OtpError(429, 'OTP_LOCKED', `Verification temporarily locked. Try again in ${retryAfter}s.`, retryAfter);
    }
    if (record.expiresAt.getTime() <= now.getTime()) {
        throw new OtpError(400, 'OTP_EXPIRED', 'OTP has expired. Please request a new code.');
    }
    if (record.attempts >= record.maxAttempts) {
        const lockedUntil = new Date(now.getTime() + OTP_LOCKOUT_MS);
        await db
            .update(otpCodes)
            .set({ lockedUntil })
            .where(eq(otpCodes.id, record.id));
        throw new OtpError(429, 'OTP_MAX_ATTEMPTS', 'Maximum OTP attempts exceeded. Account verification locked for 15 minutes.');
    }
    const valid = verifyOtpHash(params.code.trim(), normalizedTarget, record.codeHash);
    if (!valid) {
        const nextAttempts = record.attempts + 1;
        const hitLimit = nextAttempts >= record.maxAttempts;
        await db
            .update(otpCodes)
            .set({
            attempts: nextAttempts,
            ...(hitLimit ? { lockedUntil: new Date(now.getTime() + OTP_LOCKOUT_MS) } : {}),
        })
            .where(eq(otpCodes.id, record.id));
        if (hitLimit) {
            throw new OtpError(429, 'OTP_MAX_ATTEMPTS', 'Maximum OTP attempts exceeded. Verification locked for 15 minutes.');
        }
        throw new OtpError(400, 'OTP_INVALID', `Invalid OTP code. ${record.maxAttempts - nextAttempts} attempts remaining.`);
    }
    await db
        .update(otpCodes)
        .set({ consumedAt: now })
        .where(eq(otpCodes.id, record.id));
    return { userId: record.userId };
}
//# sourceMappingURL=otp.js.map