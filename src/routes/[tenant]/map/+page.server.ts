import { db } from '$lib/server/db';
import { tenants, mapLayers, geoserverLayers, geoserverWorkspaces } from '$lib/server/db/schema';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eq, and } from 'drizzle-orm';
import * as geoserverClient from '$lib/server/geoserver/client';

export const load: PageServerLoad = async ({ params }) => {
    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    // Get published layers for this tenant
    const publishedLayers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            slug: mapLayers.slug,
            geometryType: mapLayers.geometryType,
            isPublic: mapLayers.isPublic,
            style: mapLayers.style,
            workspaceName: geoserverWorkspaces.name
        })
        .from(mapLayers)
        .innerJoin(geoserverLayers, eq(mapLayers.id, geoserverLayers.layerId))
        .innerJoin(geoserverWorkspaces, eq(mapLayers.tenantId, geoserverWorkspaces.tenantId))
        .where(
            and(
                eq(mapLayers.tenantId, tenant.id),
                eq(mapLayers.isPublic, true),
                eq(geoserverLayers.published, true)
            )
        );

    const layersWithUrls = publishedLayers.map((layer) => ({
        ...layer,
        wmsUrl: geoserverClient.getWMSLayerUrl(layer.workspaceName, `layer_${layer.slug}`),
        layerName: `${layer.workspaceName}:layer_${layer.slug}`
    }));

    return {
        tenant,
        layers: layersWithUrls
    };
};
