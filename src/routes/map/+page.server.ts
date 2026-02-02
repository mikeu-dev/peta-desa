import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, geoserverLayers, geoserverWorkspaces, tenants } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import * as geoserverClient from '$lib/server/geoserver/client';

export const load: PageServerLoad = async () => {
    // Get all public and published layers with tenant info
    const layers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            slug: mapLayers.slug,
            geometryType: mapLayers.geometryType,
            style: mapLayers.style,
            tenantId: mapLayers.tenantId,
            tenantName: tenants.name,
            tenantSlug: tenants.slug,
            tenantLogo: tenants.logoUrl,
            workspaceName: geoserverWorkspaces.name
        })
        .from(mapLayers)
        .innerJoin(geoserverLayers, eq(mapLayers.id, geoserverLayers.layerId))
        .innerJoin(tenants, eq(mapLayers.tenantId, tenants.id))
        .innerJoin(geoserverWorkspaces, eq(mapLayers.tenantId, geoserverWorkspaces.tenantId))
        .where(and(
            eq(mapLayers.isPublic, true),
            eq(geoserverLayers.published, true)
        ));

    const layersWithUrls = layers.map((layer) => ({
        ...layer,
        wmsUrl: geoserverClient.getWMSLayerUrl(layer.workspaceName, `layer_${layer.slug}`),
        layerName: `${layer.workspaceName}:layer_${layer.slug}`
    }));

    return {
        layers: layersWithUrls
    };
};
