/**
 * Payment Service
 * Midtrans Integration for SaaS Billing
 */

import { db } from '$lib/server/db';
import { payments, invoices } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { markInvoiceAsPaid } from './invoicing';

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-placeholder';
const MIDTRANS_IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === 'true';
const BASE_URL = MIDTRANS_IS_PRODUCTION
    ? 'https://app.midtrans.com/snap/v1'
    : 'https://app.sandbox.midtrans.com/snap/v1';

/**
 * Request a Snap Token from Midtrans
 */
export async function createSnapToken(invoiceId: string, tenantId: string) {
    // Get invoice details
    const [invoice] = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, invoiceId))
        .limit(1);

    if (!invoice) throw new Error('Invoice not found');

    const authHeader = Buffer.from(`${MIDTRANS_SERVER_KEY}:`).toString('base64');

    const payload = {
        transaction_details: {
            order_id: invoiceId,
            gross_amount: Math.round(Number(invoice.amount))
        },
        credit_card: {
            secure: true
        },
        customer_details: {
            // In a real app, fetch tenant admin email/name
            first_name: `Tenant ${tenantId.substring(0, 8)}`,
            email: `billing@tenant-${tenantId.substring(0, 8)}.com`
        },
        item_details: (invoice.items as any[]).map(item => ({
            id: 'sub',
            price: Math.round(item.amount),
            quantity: 1,
            name: item.description
        }))
    };

    const response = await fetch(`${BASE_URL}/transactions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Basic ${authHeader}`
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const error = await response.json();
        console.error('Midtrans Snap Error:', error);
        throw new Error('Failed to create payment session');
    }

    const result = await response.json();

    // Log the pending payment
    await db.insert(payments).values({
        invoiceId,
        tenantId,
        amount: invoice.amount,
        status: 'pending',
        externalId: invoiceId // Use invoiceId as orderId
    });

    return result.token;
}

/**
 * Handle Midtrans Webhook (Notification)
 */
export async function handlePaymentNotification(payload: any) {
    const { order_id, transaction_status, payment_type, transaction_id } = payload;

    console.log(`Payment notification for ${order_id}: ${transaction_status}`);

    const statusMap: Record<string, string> = {
        'settlement': 'success',
        'capture': 'success',
        'pending': 'pending',
        'deny': 'failure',
        'expire': 'expire',
        'cancel': 'cancel'
    };

    const normalizedStatus = statusMap[transaction_status] || transaction_status;

    // Update payment record
    await db
        .update(payments)
        .set({
            status: normalizedStatus,
            method: payment_type,
            rawResponse: payload,
            externalId: transaction_id // Real transaction ID from Midtrans
        })
        .where(eq(payments.invoiceId, order_id));

    // If success, mark invoice as paid
    if (normalizedStatus === 'success') {
        await markInvoiceAsPaid(order_id, payment_type);
    }

    return { success: true };
}
