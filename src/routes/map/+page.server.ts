import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, geoserverLayers, geoserverWorkspaces, tenants } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import * as geoserverService from '$lib/server/geoserver/service';

export const load: PageServerLoad = async () => {
    // Get all public and published layers
    const layers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            slug: mapLayers.slug,
            geometryType: mapLayers.geometryType,
            tenantId: mapLayers.tenantId
        })
        .from(mapLayers)
        .innerJoin(geoserverLayers, eq(mapLayers.id, geoserverLayers.layerId))
        .where(and(eq(mapLayers.isPublic, true), eq(geoserverLayers.published, true)));

    // Get WMS URLs for each layer
    const layersWithUrls = await Promise.all(
        layers.map(async (layer) => {
            const wmsUrl = await geoserverService.getLayerWmsUrl(layer.id);
            const [workspace] = await db
                .select({ name: geoserverWorkspaces.name })
                .from(geoserverWorkspaces)
                .where(eq(geoserverWorkspaces.tenantId, layer.tenantId));

            return {
                ...layer,
                wmsUrl,
                layerName: workspace ? `${workspace.name}:layer_${layer.slug}` : null
            };
        })
    );

    return {
        layers: layersWithUrls.filter((l) => l.wmsUrl && l.layerName)
    };
};
