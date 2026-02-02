/**
 * GeoServer Service
 * High-level service for managing GeoServer resources in sync with database
 */

import { db } from '$lib/server/db';
import {
    geoserverWorkspaces,
    geoserverDatastores,
    geoserverLayers,
    mapLayers,
    tenants
} from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import * as geoserverClient from './client';
import { env } from '$env/dynamic/private';

/**
 * Initialize GeoServer workspace and datastore for a tenant
 */
export async function initializeTenantWorkspace(tenantId: string): Promise<{
    workspaceId: string;
    datastoreId: string;
}> {
    // Get tenant info
    const [tenant] = await db.select().from(tenants).where(eq(tenants.id, tenantId));
    if (!tenant) throw new Error('Tenant not found');

    const workspaceName = `petadesa_${tenant.slug}`;
    const datastoreName = 'postgis';

    // Create workspace in GeoServer
    await geoserverClient.createWorkspace(workspaceName);

    // Create PostGIS datastore in GeoServer
    await geoserverClient.createPostGISDatastore(workspaceName, datastoreName, {
        host: env.GEOSERVER_DB_HOST || 'db',
        port: env.GEOSERVER_DB_PORT || '5432',
        database: env.GEOSERVER_DB_NAME || 'local',
        user: env.GEOSERVER_DB_USER || 'root',
        password: env.GEOSERVER_DB_PASSWORD || 'mysecretpassword',
        schema: 'public'
    });

    // Save to database
    const [workspace] = await db
        .insert(geoserverWorkspaces)
        .values({
            tenantId,
            name: workspaceName
        })
        .onConflictDoNothing()
        .returning();

    const [datastore] = await db
        .insert(geoserverDatastores)
        .values({
            workspaceId: workspace.id,
            name: datastoreName,
            connection: {
                host: env.GEOSERVER_DB_HOST || 'db',
                port: env.GEOSERVER_DB_PORT || '5432',
                database: env.GEOSERVER_DB_NAME || 'local'
            }
        })
        .onConflictDoNothing()
        .returning();

    return {
        workspaceId: workspace.id,
        datastoreId: datastore.id
    };
}

/**
 * Publish a map layer to GeoServer
 */
export async function publishLayer(layerId: string): Promise<boolean> {
    // Get layer with tenant info
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId));

    if (!layer) throw new Error('Layer not found');

    // Get tenant's GeoServer workspace
    const [workspace] = await db
        .select()
        .from(geoserverWorkspaces)
        .where(eq(geoserverWorkspaces.tenantId, layer.tenantId));

    if (!workspace) {
        // Initialize workspace if not exists
        await initializeTenantWorkspace(layer.tenantId);
        return publishLayer(layerId); // Retry
    }

    // Get datastore
    const [datastore] = await db
        .select()
        .from(geoserverDatastores)
        .where(eq(geoserverDatastores.workspaceId, workspace.id));

    if (!datastore) throw new Error('Datastore not found');

    // Create a view or use map_features table with layer filter
    // For now, we'll publish map_features and use CQL filters
    const featureTypeName = `layer_${layer.slug}`;

    // Publish feature type to GeoServer
    const published = await geoserverClient.publishFeatureType(
        workspace.name,
        datastore.name,
        'map_features', // Table name
        {
            title: layer.name,
            srs: `EPSG:${layer.srid}`
        }
    );

    if (published) {
        // Save to database
        await db
            .insert(geoserverLayers)
            .values({
                layerId: layer.id,
                datastoreId: datastore.id,
                published: true,
                wmsEnabled: true,
                wfsEnabled: true,
                wmtsEnabled: false
            })
            .onConflictDoNothing();
    }

    return published;
}

/**
 * Unpublish a map layer from GeoServer
 */
export async function unpublishLayer(layerId: string): Promise<boolean> {
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId));

    if (!layer) throw new Error('Layer not found');

    const [workspace] = await db
        .select()
        .from(geoserverWorkspaces)
        .where(eq(geoserverWorkspaces.tenantId, layer.tenantId));

    if (!workspace) return false;

    const [datastore] = await db
        .select()
        .from(geoserverDatastores)
        .where(eq(geoserverDatastores.workspaceId, workspace.id));

    if (!datastore) return false;

    const featureTypeName = `layer_${layer.slug}`;

    const unpublished = await geoserverClient.unpublishFeatureType(
        workspace.name,
        datastore.name,
        featureTypeName
    );

    if (unpublished) {
        await db
            .delete(geoserverLayers)
            .where(eq(geoserverLayers.layerId, layerId));
    }

    return unpublished;
}

/**
 * Apply SLD style to a layer
 */
export async function applyLayerStyle(
    layerId: string,
    styleName: string,
    sldContent: string
): Promise<boolean> {
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId));

    if (!layer) throw new Error('Layer not found');

    const [workspace] = await db
        .select()
        .from(geoserverWorkspaces)
        .where(eq(geoserverWorkspaces.tenantId, layer.tenantId));

    if (!workspace) throw new Error('Workspace not found');

    // Create style in GeoServer
    await geoserverClient.createStyle(styleName, sldContent, workspace.name);

    // Apply style to layer
    const geoserverLayerName = `${workspace.name}:layer_${layer.slug}`;
    return geoserverClient.setLayerStyle(geoserverLayerName, styleName);
}

/**
 * Get WMS URL for a layer
 */
export async function getLayerWmsUrl(layerId: string): Promise<string | null> {
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId));

    if (!layer) return null;

    const [workspace] = await db
        .select()
        .from(geoserverWorkspaces)
        .where(eq(geoserverWorkspaces.tenantId, layer.tenantId));

    if (!workspace) return null;

    return geoserverClient.getWMSLayerUrl(workspace.name, `layer_${layer.slug}`);
}

/**
 * Get WFS URL for a layer
 */
export async function getLayerWfsUrl(layerId: string): Promise<string | null> {
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId));

    if (!layer) return null;

    const [workspace] = await db
        .select()
        .from(geoserverWorkspaces)
        .where(eq(geoserverWorkspaces.tenantId, layer.tenantId));

    if (!workspace) return null;

    return geoserverClient.getWFSLayerUrl(workspace.name, `layer_${layer.slug}`);
}

/**
 * Check GeoServer connection status
 */
export async function checkGeoServerStatus(): Promise<boolean> {
    try {
        const workspaces = await geoserverClient.listWorkspaces();
        return Array.isArray(workspaces);
    } catch {
        return false;
    }
}
