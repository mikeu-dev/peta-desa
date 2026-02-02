import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import * as apiService from '$lib/server/services/api-keys';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    // Check permission
    if (!locals.user.permissions.includes('settings:manage')) {
        throw error(403, 'Forbidden');
    }

    const apiKeys = await apiService.listApiKeys(tenant.id);

    return {
        tenant,
        apiKeys
    };
};

export const actions: Actions = {
    create: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('settings:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const name = formData.get('name') as string;

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        const newKey = await apiService.createApiKey(tenant.id, name);

        return {
            success: true,
            message: 'API Key created successfully',
            newKey: {
                name: newKey.name,
                rawKey: newKey.rawKey
            }
        };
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

        await apiService.deleteApiKey(id, tenant.id);

        return { success: true, message: 'API Key deleted successfully' };
    }
};
