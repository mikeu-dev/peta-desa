import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handlePaymentNotification } from '$lib/server/services/payments';

/**
 * POST /api/webhooks/payments/midtrans
 * Receive notifications from Midtrans
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        const payload = await request.json();

        // Validation: In a production app, verify the signature key from Midtrans
        // For sandbox and MVP, we trust the payload but log it

        await handlePaymentNotification(payload);

        return json({ status: 'ok' });
    } catch (err) {
        console.error('Midtrans Webhook Error:', err);
        return json({ status: 'error', message: 'Internal server error' }, { status: 500 });
    }
};
