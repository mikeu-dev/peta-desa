import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, tenants, geoserverLayers } from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
    const layers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            slug: mapLayers.slug,
            geometryType: mapLayers.geometryType,
            isPublic: mapLayers.isPublic,
            createdAt: mapLayers.createdAt,
            tenantId: mapLayers.tenantId,
            tenantName: tenants.name
        })
        .from(mapLayers)
        .leftJoin(tenants, eq(mapLayers.tenantId, tenants.id))
        .orderBy(desc(mapLayers.createdAt));

    // Check publish status for each layer
    const layersWithStatus = await Promise.all(
        layers.map(async (layer) => {
            const [geoLayer] = await db
                .select()
                .from(geoserverLayers)
                .where(eq(geoserverLayers.layerId, layer.id));

            return {
                ...layer,
                tenantName: layer.tenantName || 'Unknown',
                isPublished: geoLayer?.published ?? false,
                createdAt: layer.createdAt.toLocaleDateString('id-ID')
            };
        })
    );

    return {
        layers: layersWithStatus
    };
};
