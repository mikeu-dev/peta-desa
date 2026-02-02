import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { mapLayers, tenants } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { createLayerWithData, importGeoJSON } from '$lib/server/services/gis';
import { canCreateLayer } from '$lib/server/services/usage';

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

    // Get existing layers for "import to existing layer" option
    const layers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            geometryType: mapLayers.geometryType
        })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenant.id))
        .orderBy(mapLayers.name);

    return { layers };
};

export const actions: Actions = {
    import: async ({ request, params, locals }) => {
        if (!locals.user) throw fail(401, { message: 'Unauthorized' });
        const tenant = await getTenantBySlug(params.tenant);
        if (!tenant) {
            return fail(404, { message: 'Tenant not found' });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;
        const mode = formData.get('mode') as string; // 'new' or 'existing'
        const layerId = formData.get('layerId') as string;
        const layerName = formData.get('layerName') as string;
        const replace = formData.get('replace') === 'true';

        if (!file || file.size === 0) {
            return fail(400, { message: 'Please select a file to import' });
        }

        // Check file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            return fail(400, { message: 'File size must be less than 10MB' });
        }

        // Read and parse file
        let geojsonData: unknown;
        try {
            const text = await file.text();
            geojsonData = JSON.parse(text);
        } catch (error) {
            return fail(400, { message: 'Invalid JSON file' });
        }

        if (mode === 'new') {
            // Check if can create new layer
            const limitCheck = await canCreateLayer(tenant.id);
            if (!limitCheck.allowed) {
                return fail(400, { message: limitCheck.message });
            }

            if (!layerName || layerName.length < 2) {
                return fail(400, { message: 'Layer name is required' });
            }

            // We need to determine geometryType from GeoJSON if not provided
            // For simplicity, we'll try to find the first feature's geometry type
            let geometryType = 'POINT';
            if (geojsonData && (geojsonData as any).features?.[0]?.geometry?.type) {
                const type = (geojsonData as any).features[0].geometry.type.toUpperCase();
                if (['POINT', 'LINESTRING', 'POLYGON'].includes(type)) {
                    geometryType = type;
                }
            }

            const result = await createLayerWithData(tenant.id, layerName, layerName.toLowerCase().replace(/\s+/g, '-'), geometryType, geojsonData, locals.user.id);

            if (!result.success) {
                return fail(400, { message: 'Layer creation failed' });
            }

            return {
                success: true,
                message: `Created layer with ${result.importResult?.featuresCount || 0} features`,
                layerId: result.layerId
            };
        } else {
            // Import to existing layer
            if (!layerId) {
                return fail(400, { message: 'Please select a layer' });
            }

            const result = await importGeoJSON(tenant.id, layerId, geojsonData, locals.user.id, { replace });

            if (!result.success) {
                return fail(400, { message: result.error || 'Import failed' });
            }

            return {
                success: true,
                message: `Imported ${result.featuresCount} features successfully.`
            };
        }
    }
};
