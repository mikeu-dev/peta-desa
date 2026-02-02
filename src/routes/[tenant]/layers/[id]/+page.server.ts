import { db } from '$lib/server/db';
import { mapLayers, tenants } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eq, and } from 'drizzle-orm';
import { getLayerSchema } from '$lib/server/services/gis';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(and(
            eq(mapLayers.id, params.id),
            eq(mapLayers.tenantId, tenant.id)
        ))
        .limit(1);

    if (!layer) throw error(404, 'Layer not found');

    // Get layer schema for dynamic forms
    const schema = await getLayerSchema(layer.id);

    return {
        tenant,
        layer,
        schema
    };
};
