/**
 * Invoicing Service
 * Handles creation and lifecycle of tenant invoices
 */

import { db } from '$lib/server/db';
import { invoices, tenants, tenantSubscriptions, subscriptionPlans } from '$lib/server/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export interface InvoiceItem {
    description: string;
    amount: number;
}

/**
 * Create a new invoice for a tenant
 */
export async function createInvoice(
    tenantId: string,
    subscriptionId: string | null,
    amount: number,
    items: InvoiceItem[],
    dueDate?: Date
): Promise<string> {
    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 7); // Default 7 days

    const [newInvoice] = await db
        .insert(invoices)
        .values({
            tenantId,
            subscriptionId,
            amount: amount.toString(),
            dueDate: dueDate || defaultDueDate,
            items,
            status: 'pending'
        })
        .returning({ id: invoices.id });

    return newInvoice.id;
}

/**
 * Get invoice by ID
 */
export async function getInvoiceById(invoiceId: string) {
    const [invoice] = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, invoiceId))
        .limit(1);

    return invoice;
}

/**
 * Get tenant invoices
 */
export async function getTenantInvoices(tenantId: string) {
    return await db
        .select()
        .from(invoices)
        .where(eq(invoices.tenantId, tenantId))
        .orderBy(desc(invoices.createdAt));
}

/**
 * Mark invoice as paid
 */
export async function markInvoiceAsPaid(invoiceId: string, paymentMethod: string) {
    await db
        .update(invoices)
        .set({
            status: 'paid',
            paidAt: new Date(),
            updatedAt: new Date()
        })
        .where(eq(invoices.id, invoiceId));
}

/**
 * Generate invoice for subscription renewal/upgrade
 */
export async function generateSubscriptionInvoice(tenantId: string, planId: string): Promise<string | null> {
    // Get plan details
    const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, planId))
        .limit(1);

    if (!plan) return null;

    // In a real app, prices might be in the DB. For now, let's mock prices.
    const prices: Record<string, number> = {
        'Free': 0,
        'Trial': 0,
        'Professional': 500000, // Rp 500.000 / bln
        'Enterprise': 2500000 // Rp 2.500.000 / bln
    };

    const price = prices[plan.name] || 0;
    if (price === 0) return null;

    // Get current subscription to link
    const [sub] = await db
        .select()
        .from(tenantSubscriptions)
        .where(eq(tenantSubscriptions.tenantId, tenantId))
        .orderBy(desc(tenantSubscriptions.startDate))
        .limit(1);

    return await createInvoice(
        tenantId,
        sub?.id || null,
        price,
        [{ description: `Subscription Plan: ${plan.name} (1 Year)`, amount: price }]
    );
}
