import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { getTenantUsage } from '$lib/server/services/usage';
import { getAllPlans, getTenantSubscription } from '$lib/server/services/billing';
import { getTenantInvoices, generateSubscriptionInvoice } from '$lib/server/services/invoicing';
import { createSnapToken } from '$lib/server/services/payments';


async function getTenantBySlug(slug: string) {
    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, slug))
        .limit(1);
    return tenant;
}

export const load: PageServerLoad = async ({ parent }) => {
    const { tenant } = await parent();

    const [usage, subscription, plans, invoices] = await Promise.all([
        getTenantUsage(tenant.id),
        getTenantSubscription(tenant.id),
        getAllPlans(),
        getTenantInvoices(tenant.id)
    ]);

    return {
        usage,
        subscription,
        plans,
        invoices
    };

};

export const actions: Actions = {
    upgrade: async ({ request, params }) => {
        const tenant = await getTenantBySlug(params.tenant);
        if (!tenant) {
            return fail(404, { message: 'Tenant not found' });
        }

        const formData = await request.formData();
        const planId = formData.get('planId') as string;

        if (!planId) {
            return fail(400, { message: 'Plan ID required' });
        }

        try {
            // 1. Generate Invoice
            const invoiceId = await generateSubscriptionInvoice(tenant.id, planId);

            if (!invoiceId) {
                return fail(400, { message: 'Failed to generate invoice' });
            }

            // 2. Create Midtrans Snap Token
            const snapToken = await createSnapToken(invoiceId, tenant.id);

            return {
                success: true,
                message: 'Silakan selesaikan pembayaran',
                snapToken,
                invoiceId
            };
        } catch (err: any) {
            console.error('Upgrade Error:', err);
            return fail(500, { message: err.message || 'Payment initialization failed' });
        }

    }
};
