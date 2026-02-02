import { db } from '$lib/server/db';
import { mapLayers, tenants } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { eq, and } from 'drizzle-orm';
import * as gisService from '$lib/server/services/gis';
import * as geoserverService from '$lib/server/geoserver/service';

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
        .where(
            and(
                eq(mapLayers.id, params.id),
                eq(mapLayers.tenantId, tenant.id)
            )
        )
        .limit(1);

    if (!layer) throw error(404, 'Layer not found');

    return {
        tenant,
        layer: layer as any // Cast to any to avoid complex nested type issues for now
    };
};

export const actions: Actions = {
    save: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('layers:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const styleJson = formData.get('style') as string;
        const style = JSON.parse(styleJson);

        const [layer] = await db
            .select()
            .from(mapLayers)
            .where(eq(mapLayers.id, params.id))
            .limit(1);

        if (!layer) throw error(404, 'Layer not found');

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        // 1. Update style in database
        await gisService.updateLayerStyle(layer.id, style, tenant.id, locals.user.id);

        // 2. Generate SLD
        const sldContent = gisService.generateSLD(layer.slug, layer.geometryType, style);
        const styleName = `style_${layer.slug}`;

        // 3. Apply to GeoServer
        try {
            await geoserverService.applyLayerStyle(layer.id, styleName, sldContent);
        } catch (err) {
            console.error('Failed to apply GeoServer style:', err);
        }

        return { success: true, message: 'Style saved successfully' };
    }
};
