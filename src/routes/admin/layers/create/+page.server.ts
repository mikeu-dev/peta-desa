import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, tenants, villages } from '$lib/server/db/schema';

export const load: PageServerLoad = async () => {
    const allTenants = await db.select({ id: tenants.id, name: tenants.name }).from(tenants);
    const allVillages = await db.select({ id: villages.id, name: villages.name }).from(villages);

    return {
        tenants: allTenants,
        villages: allVillages
    };
};

export const actions: Actions = {
    default: async ({ request, locals }) => {
        const formData = await request.formData();
        const name = formData.get('name')?.toString();
        const slug = formData.get('slug')?.toString();
        const tenantId = formData.get('tenantId')?.toString();
        const geometryType = formData.get('geometryType')?.toString() || 'POLYGON';
        const srid = parseInt(formData.get('srid')?.toString() || '4326');
        const villageId = formData.get('villageId')?.toString() || null;
        const isPublic = formData.get('isPublic') === 'true';
        const isVersioned = formData.get('isVersioned') === 'true';

        if (!name || !slug || !tenantId) {
            return fail(400, {
                message: 'Name, slug, and tenant are required',
                data: { name, slug, tenantId }
            });
        }

        if (!/^[a-z0-9-]+$/.test(slug)) {
            return fail(400, {
                message: 'Slug must contain only lowercase letters, numbers, and hyphens',
                data: { name, slug, tenantId }
            });
        }

        try {
            await db.insert(mapLayers).values({
                name,
                slug,
                tenantId,
                geometryType,
                srid,
                villageId,
                isPublic,
                isVersioned,
                createdBy: locals.user?.id
            });
        } catch (error: any) {
            return fail(500, {
                message: 'Failed to create layer: ' + error.message,
                data: { name, slug, tenantId }
            });
        }

        throw redirect(302, '/admin/layers');
    }
};
