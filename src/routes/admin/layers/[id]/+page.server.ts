import { error, fail } from '@sveltejs/kit';
import { eq, count } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, tenants, geoserverLayers } from '$lib/server/db/schema';
import * as geoserverService from '$lib/server/geoserver/service';

export const load: PageServerLoad = async ({ params }) => {
    const [layer] = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            slug: mapLayers.slug,
            geometryType: mapLayers.geometryType,
            srid: mapLayers.srid,
            isPublic: mapLayers.isPublic,
            isVersioned: mapLayers.isVersioned,
            createdAt: mapLayers.createdAt,
            tenantId: mapLayers.tenantId,
            tenantName: tenants.name
        })
        .from(mapLayers)
        .leftJoin(tenants, eq(mapLayers.tenantId, tenants.id))
        .where(eq(mapLayers.id, params.id));

    if (!layer) {
        throw error(404, 'Layer not found');
    }

    // Get feature count
    const [result] = await db
        .select({ count: count() })
        .from(mapFeatures)
        .where(eq(mapFeatures.layerId, params.id));

    // Get GeoServer status
    const [geoLayer] = await db
        .select()
        .from(geoserverLayers)
        .where(eq(geoserverLayers.layerId, params.id));

    let wmsUrl = null;
    let wfsUrl = null;
    if (geoLayer?.published) {
        wmsUrl = await geoserverService.getLayerWmsUrl(params.id);
        wfsUrl = await geoserverService.getLayerWfsUrl(params.id);
    }

    return {
        layer: {
            ...layer,
            createdAt: layer.createdAt.toLocaleDateString('id-ID')
        },
        featureCount: result.count,
        geoserverStatus: {
            published: geoLayer?.published ?? false,
            wmsEnabled: geoLayer?.wmsEnabled ?? false,
            wfsEnabled: geoLayer?.wfsEnabled ?? false,
            wmsUrl,
            wfsUrl
        }
    };
};

export const actions: Actions = {
    publish: async ({ params }) => {
        try {
            const published = await geoserverService.publishLayer(params.id);
            if (published) {
                return { success: true, message: 'Layer published to GeoServer successfully!' };
            } else {
                return fail(500, { success: false, message: 'Failed to publish layer' });
            }
        } catch (err: any) {
            return fail(500, { success: false, message: err.message });
        }
    },

    unpublish: async ({ params }) => {
        try {
            const unpublished = await geoserverService.unpublishLayer(params.id);
            if (unpublished) {
                return { success: true, message: 'Layer unpublished from GeoServer' };
            } else {
                return fail(500, { success: false, message: 'Failed to unpublish layer' });
            }
        } catch (err: any) {
            return fail(500, { success: false, message: err.message });
        }
    }
};
