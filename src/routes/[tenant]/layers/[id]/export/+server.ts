import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, tenants } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { exportLayerAsGeoJSON } from '$lib/server/services/gis';

export const GET: RequestHandler = async ({ params }) => {
    const { tenant: tenantSlug, id: layerId } = params;

    // Get tenant
    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, tenantSlug))
        .limit(1);

    if (!tenant) {
        throw error(404, 'Tenant not found');
    }

    // Get layer info for filename
    const [layer] = await db
        .select({ name: mapLayers.name, slug: mapLayers.slug })
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId))
        .limit(1);

    if (!layer) {
        throw error(404, 'Layer not found');
    }

    // Export as GeoJSON
    const result = await exportLayerAsGeoJSON(tenant.id, layerId);

    if (!result.success) {
        throw error(500, result.error || 'Export failed');
    }

    const filename = `${layer.slug || layer.name.toLowerCase().replace(/\s+/g, '_')}.geojson`;

    return new Response(JSON.stringify(result.data, null, 2), {
        headers: {
            'Content-Type': 'application/geo+json',
            'Content-Disposition': `attachment; filename="${filename}"`
        }
    });
};
