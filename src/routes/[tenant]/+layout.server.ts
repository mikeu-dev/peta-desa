import { redirect, error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { db } from '$lib/server/db';
import { tenants, tenantSubscriptions, tenantUsage, subscriptionPlans } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: LayoutServerLoad = async (event) => {
    const { params, locals } = event;
    const tenantSlug = params.tenant;

    // Ignore assets/files matching tenant route
    if (tenantSlug.includes('.') || tenantSlug === 'favicon.ico') {
        throw error(404, 'Not found');
    }

    // Get tenant by slug
    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, tenantSlug))
        .limit(1);

    if (!tenant) {
        throw redirect(302, '/404');
    }

    // Check if tenant is active
    if (tenant.status !== 'active') {
        throw redirect(302, '/suspended');
    }

    // Get subscription info
    const [subscription] = await db
        .select({
            subscription: tenantSubscriptions,
            plan: subscriptionPlans
        })
        .from(tenantSubscriptions)
        .leftJoin(subscriptionPlans, eq(tenantSubscriptions.planId, subscriptionPlans.id))
        .where(eq(tenantSubscriptions.tenantId, tenant.id))
        .limit(1);

    // Get usage
    const [usage] = await db
        .select()
        .from(tenantUsage)
        .where(eq(tenantUsage.tenantId, tenant.id))
        .limit(1);

    // Check if user is authenticated and belongs to this tenant
    const user = locals.user;
    const isAuthenticated = !!user;

    return {
        tenant: {
            id: tenant.id,
            name: tenant.name,
            slug: tenant.slug,
            domain: tenant.domain
        },
        subscription: subscription ? {
            planName: subscription.plan?.name || 'Free',
            status: subscription.subscription.status,
            endDate: subscription.subscription.endDate,
            maxUsers: subscription.plan?.maxUsers || 2,
            maxLayers: subscription.plan?.maxLayers || 5,
            maxFeatures: subscription.plan?.maxFeatures || 1000,
            maxStorageMb: subscription.plan?.maxStorageMb || 100
        } : null,
        usage: usage ? {
            usedStorageMb: usage.usedStorageMb,
            totalLayers: usage.totalLayers,
            totalFeatures: usage.totalFeatures
        } : { usedStorageMb: 0, totalLayers: 0, totalFeatures: 0 },
        user: isAuthenticated ? user : null,
        isAuthenticated
    };
};
