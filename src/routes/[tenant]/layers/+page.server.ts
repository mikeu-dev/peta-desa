import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, geoserverLayers } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent }) => {
    const { tenant } = await parent();

    const layers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            slug: mapLayers.slug,
            geometryType: mapLayers.geometryType,
            isPublic: mapLayers.isPublic,
            createdAt: mapLayers.createdAt,
            featureCount: sql<number>`(SELECT COUNT(*) FROM map_features WHERE layer_id = ${mapLayers.id})`.as('feature_count')
        })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenant.id))
        .orderBy(mapLayers.name);

    // Get published status for each layer
    const publishedLayers = await db
        .select({ layerId: geoserverLayers.layerId })
        .from(geoserverLayers);

    const publishedLayerIds = new Set(publishedLayers.map((l) => l.layerId));

    return {
        layers: layers.map((layer) => ({
            ...layer,
            isPublished: publishedLayerIds.has(layer.id),
            createdAt: layer.createdAt.toLocaleDateString('id-ID')
        }))
    };
};
