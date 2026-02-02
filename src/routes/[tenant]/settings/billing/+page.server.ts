import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { getTenantUsage } from '$lib/server/services/usage';
import { getAllPlans, getTenantSubscription, upgradePlan } from '$lib/server/services/billing';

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

    const [usage, subscription, plans] = await Promise.all([
        getTenantUsage(tenant.id),
        getTenantSubscription(tenant.id),
        getAllPlans()
    ]);

    return {
        usage,
        subscription,
        plans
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

        const result = await upgradePlan(tenant.id, planId);

        if (!result.success) {
            return fail(400, { message: result.message });
        }

        return { success: true, message: 'Plan upgraded successfully' };
    }
};
