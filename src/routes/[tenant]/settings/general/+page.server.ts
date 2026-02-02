import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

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

    // Get full tenant details
    const [tenantDetails] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.id, tenant.id));

    return {
        tenantDetails: {
            id: tenantDetails.id,
            name: tenantDetails.name,
            slug: tenantDetails.slug,
            domain: tenantDetails.domain,
            logoUrl: tenantDetails.logoUrl,
            primaryColor: tenantDetails.primaryColor,
            defaultCenter: tenantDetails.defaultCenter,
            defaultZoom: tenantDetails.defaultZoom
        }
    };
};

export const actions: Actions = {
    update: async ({ request, params }) => {
        const tenant = await getTenantBySlug(params.tenant);
        if (!tenant) {
            return fail(404, { message: 'Tenant not found' });
        }

        const formData = await request.formData();

        const name = formData.get('name') as string;
        const domain = formData.get('domain') as string || null;
        const logoUrl = formData.get('logoUrl') as string || null;
        const primaryColor = formData.get('primaryColor') as string || null;

        if (!name || name.length < 3) {
            return fail(400, { message: 'Name must be at least 3 characters' });
        }

        try {
            await db
                .update(tenants)
                .set({
                    name,
                    domain,
                    logoUrl,
                    primaryColor
                })
                .where(eq(tenants.id, tenant.id));

            return { success: true, message: 'Settings updated successfully' };
        } catch (error) {
            console.error('Update error:', error);
            return fail(500, { message: 'Failed to update settings' });
        }
    },

    updateMap: async ({ request, params }) => {
        const tenant = await getTenantBySlug(params.tenant);
        if (!tenant) {
            return fail(404, { message: 'Tenant not found' });
        }

        const formData = await request.formData();

        const centerLng = parseFloat(formData.get('centerLng') as string);
        const centerLat = parseFloat(formData.get('centerLat') as string);
        const zoom = parseInt(formData.get('zoom') as string);

        if (isNaN(centerLng) || isNaN(centerLat) || isNaN(zoom)) {
            return fail(400, { message: 'Invalid map settings' });
        }

        try {
            await db
                .update(tenants)
                .set({
                    defaultCenter: [centerLng, centerLat],
                    defaultZoom: zoom
                })
                .where(eq(tenants.id, tenant.id));

            return { success: true, message: 'Map settings updated' };
        } catch (error) {
            return fail(500, { message: 'Failed to update map settings' });
        }
    }
};
