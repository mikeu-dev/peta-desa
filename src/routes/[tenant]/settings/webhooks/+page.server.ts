import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { tenants, webhooks, webhookLogs } from '$lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import * as webhookService from '$lib/server/services/webhooks';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    if (!locals.user.permissions.includes('settings:manage')) {
        throw error(403, 'Forbidden');
    }

    const activeWebhooks = await webhookService.listWebhooks(tenant.id);

    // Get recent logs across all webhooks for this tenant
    const recentLogs = await db
        .select({
            log: webhookLogs,
            webhookUrl: webhooks.url
        })
        .from(webhookLogs)
        .innerJoin(webhooks, eq(webhookLogs.webhookId, webhooks.id))
        .where(eq(webhooks.tenantId, tenant.id))
        .orderBy(desc(webhookLogs.createdAt))
        .limit(50);

    return {
        tenant,
        webhooks: activeWebhooks,
        recentLogs,
        availableEvents: Object.values(webhookService.WebhookEvent)
    };
};

export const actions: Actions = {
    create: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('settings:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const url = formData.get('url') as string;
        const events = formData.getAll('events') as string[];

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        await webhookService.createWebhook(tenant.id, url, events);

        return { success: true, message: 'Webhook created successfully' };
    },

    delete: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('settings:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const id = formData.get('id') as string;

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        await webhookService.deleteWebhook(id, tenant.id);

        return { success: true, message: 'Webhook deleted successfully' };
    }
};
