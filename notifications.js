import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { env, isProduction } from '../config/env.js';
import { getDb } from '../db/index.js';
import { notifications } from '../db/schema.js';
/**
 * Sends transactional email via Resend API, falling back to Nodemailer SMTP, or dev console.
 */
export async function sendEmail(input) {
    if (env.RESEND_API_KEY) {
        try {
            const resend = new Resend(env.RESEND_API_KEY);
            await resend.emails.send({
                from: env.EMAIL_FROM,
                to: input.to,
                subject: input.subject,
                text: input.text,
                html: input.html ?? `<p>${input.text.replace(/\n/g, '<br/>')}</p>`,
            });
            return { provider: 'resend', sent: true };
        }
        catch (err) {
            if (!isProduction()) {
                console.warn('[Email:Resend] failed, trying SMTP/dev fallback:', err.message);
            }
        }
    }
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
        try {
            const transporter = nodemailer.createTransport({
                host: env.SMTP_HOST,
                port: env.SMTP_PORT,
                secure: env.SMTP_PORT === 465,
                auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
            });
            await transporter.sendMail({
                from: env.EMAIL_FROM,
                to: input.to,
                subject: input.subject,
                text: input.text,
                html: input.html,
            });
            return { provider: 'smtp', sent: true };
        }
        catch (err) {
            if (!isProduction()) {
                console.warn('[Email:SMTP] failed:', err.message);
            }
        }
    }
    if (!isProduction()) {
        console.info(`[DEV EMAIL] to=${input.to} subject="${input.subject}" body="${input.text}"`);
    }
    return { provider: 'dev-console', sent: true };
}
/**
 * Sends SMS / OTP via MSG91 (DLT template) or Twilio Verify depending on SMS_PROVIDER.
 */
export async function sendSms(input) {
    if (env.SMS_PROVIDER === 'twilio' && env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN) {
        try {
            if (env.TWILIO_VERIFY_SERVICE_SID && input.otpCode) {
                const authHeader = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
                const form = new URLSearchParams({ To: input.phone, Channel: 'sms' });
                const resp = await fetch(`https://verify.twilio.com/v2/Services/${env.TWILIO_VERIFY_SERVICE_SID}/Verifications`, {
                    method: 'POST',
                    headers: {
                        Authorization: `Basic ${authHeader}`,
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: form.toString(),
                });
                if (resp.ok)
                    return { provider: 'twilio-verify', sent: true };
            }
        }
        catch (err) {
            if (!isProduction()) {
                console.warn('[SMS:Twilio] failed:', err.message);
            }
        }
    }
    if (env.SMS_PROVIDER === 'msg91' && env.MSG91_AUTH_KEY && env.MSG91_TEMPLATE_ID) {
        try {
            const mobileDigits = input.phone.replace(/^\+/, '');
            const resp = await fetch('https://control.msg91.com/api/v5/flow/', {
                method: 'POST',
                headers: {
                    authkey: env.MSG91_AUTH_KEY,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    template_id: env.MSG91_TEMPLATE_ID,
                    sender: env.MSG91_SENDER_ID,
                    short_url: '0',
                    recipients: [
                        {
                            mobiles: mobileDigits,
                            otp: input.otpCode ?? '',
                            message: input.message,
                        },
                    ],
                }),
            });
            if (resp.ok)
                return { provider: 'msg91', sent: true };
        }
        catch (err) {
            if (!isProduction()) {
                console.warn('[SMS:MSG91] failed:', err.message);
            }
        }
    }
    if (!isProduction()) {
        // Never log OTPs in production
        console.info(`[DEV SMS] to=${input.phone} msg="${input.message}"`);
    }
    return { provider: 'dev-console', sent: true };
}
/**
 * Persists a user notification and dispatches email/SMS alerts.
 */
export async function dispatchUserNotification(params) {
    const db = getDb();
    const channels = params.channels ?? ['in_app', 'email'];
    for (const channel of channels) {
        let status = 'sent';
        try {
            if (channel === 'email' && params.email) {
                await sendEmail({ to: params.email, subject: `Nari Vita — ${params.title}`, text: params.body });
            }
            else if (channel === 'sms' && params.phone) {
                await sendSms({ phone: params.phone, message: `Nari Vita: ${params.body}` });
            }
        }
        catch {
            status = 'failed';
        }
        await db.insert(notifications).values({
            userId: params.userId,
            channel,
            title: params.title,
            body: params.body,
            status,
            metadata: params.metadata ?? {},
        });
    }
}
//# sourceMappingURL=notifications.js.map