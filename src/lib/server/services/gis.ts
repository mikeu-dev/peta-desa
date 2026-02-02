/**
 * GIS Import/Export Service
 * Handle importing and exporting GIS data in various formats
 */

import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, featureVersions, layerSchemas } from '$lib/server/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { canAddFeatures, updateTenantUsage } from './usage';
import { logAction, AuditAction, AuditEntity } from './audit';
import { dispatchWebhook, WebhookEvent } from './webhooks';


interface GeoJSONFeature {
    type: 'Feature';
    geometry: {
        type: string;
        coordinates: unknown;
    };
    properties?: Record<string, unknown>;
}

interface GeoJSONFeatureCollection {
    type: 'FeatureCollection';
    features: GeoJSONFeature[];
}

interface ImportResult {
    success: boolean;
    featuresCount: number;
    error?: string;
}

/**
 * Import GeoJSON features into a layer
 */
export async function importGeoJSON(
    tenantId: string,
    layerId: string,
    data: unknown,
    userId?: string,
    options: { replace?: boolean } = {}
): Promise<ImportResult> {
    const result: ImportResult = {
        success: false,
        featuresCount: 0
    };

    try {
        const collection = data as GeoJSONFeatureCollection;
        if (collection.type !== 'FeatureCollection' || !Array.isArray(collection.features)) {
            result.error = 'Invalid GeoJSON format';
            return result;
        }

        // Check limits
        const canAdd = await canAddFeatures(tenantId, collection.features.length);
        if (!canAdd) {
            result.error = 'Quota features terlampaui. Silakan upgrade plan Anda.';
            return result;
        }

        // Start transaction
        await db.transaction(async (tx) => {
            if (options.replace) {
                await tx.delete(mapFeatures).where(eq(mapFeatures.layerId, layerId));
            }

            // Batch insert features
            for (const feature of collection.features) {
                await tx.insert(mapFeatures).values({
                    layerId,
                    geom: sql`ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(feature.geometry)}), 4326)`,
                    properties: feature.properties || {},
                    createdBy: userId
                });
            }
        });

        result.success = true;
        result.featuresCount = collection.features.length;

        // Update usage
        await updateTenantUsage(tenantId);

        // Audit log
        await logAction({
            tenantId,
            userId,
            action: AuditAction.IMPORT,
            entity: AuditEntity.LAYER,
            entityId: layerId,
            metadata: { featuresCount: result.featuresCount }
        });

        // Webhook
        await dispatchWebhook(tenantId, WebhookEvent.LAYER_UPDATED, {
            id: layerId,
            action: 'import',
            featuresCount: result.featuresCount
        });

    } catch (e: any) {
        result.error = e.message || 'Import failed';
    }

    return result;
}

/**
 * Create a new layer and import data
 */
export async function createLayerWithData(
    tenantId: string,
    name: string,
    slug: string,
    geometryType: string,
    data: unknown,
    userId?: string
) {
    // 1. Create layer
    const [newLayer] = await db
        .insert(mapLayers)
        .values({
            tenantId,
            name,
            slug,
            geometryType,
            createdBy: userId
        })
        .returning();

    // 2. Audit log for layer creation
    await logAction({
        tenantId,
        userId,
        action: AuditAction.CREATE,
        entity: AuditEntity.LAYER,
        entityId: newLayer.id,
        metadata: { name, geometryType }
    });

    // 3. Import features
    const importResult = await importGeoJSON(tenantId, newLayer.id, data, userId);

    // 4. Webhook for layer creation
    await dispatchWebhook(tenantId, WebhookEvent.LAYER_CREATED, {
        id: newLayer.id,
        name: newLayer.name,
        slug: newLayer.slug,
        geometryType: newLayer.geometryType
    });

    return {
        success: true,
        layerId: newLayer.id,
        importResult
    };
}

/**
 * Update layer style
 */
export async function updateLayerStyle(layerId: string, styleDefinition: any, tenantId?: string, userId?: string) {
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId))
        .limit(1);

    if (!layer) throw new Error('Layer not found');

    await db
        .update(mapLayers)
        .set({ style: styleDefinition })
        .where(eq(mapLayers.id, layerId));

    // Audit log
    await logAction({
        tenantId: layer.tenantId,
        userId,
        action: AuditAction.UPDATE,
        entity: AuditEntity.LAYER,
        entityId: layerId,
        metadata: { name: layer.name, style: styleDefinition }
    });

    // Webhook
    await dispatchWebhook(layer.tenantId, WebhookEvent.LAYER_UPDATED, {
        id: layer.id,
        name: layer.name,
        action: 'style_updated'
    });
}

/**
 * Generate SLD (Styled Layer Descriptor) content from style object
 */
export function generateSLD(layerName: string, geometryType: string, style: any): string {
    const fill = style.fill || '#3b82f6';
    const stroke = style.stroke || '#2563eb';
    const strokeWidth = style.strokeWidth || 2;
    const opacity = style.opacity || 0.7;
    const pointSize = style.pointSize || 6;

    let symbolizer = '';

    if (geometryType === 'POINT') {
        symbolizer = `
            <PointSymbolizer>
              <Graphic>
                <Mark>
                  <WellKnownName>circle</WellKnownName>
                  <Fill><CssParameter name="fill">${fill}</CssParameter></Fill>
                  <Stroke>
                    <CssParameter name="stroke">${stroke}</CssParameter>
                    <CssParameter name="stroke-width">${strokeWidth}</CssParameter>
                  </Stroke>
                </Mark>
                <Size>${pointSize}</Size>
              </Graphic>
            </PointSymbolizer>`;
    } else if (geometryType === 'LINESTRING') {
        symbolizer = `
            <LineSymbolizer>
              <Stroke>
                <CssParameter name="stroke">${stroke}</CssParameter>
                <CssParameter name="stroke-width">${strokeWidth}</CssParameter>
                <CssParameter name="stroke-opacity">${opacity}</CssParameter>
              </Stroke>
            </LineSymbolizer>`;
    } else if (geometryType === 'POLYGON') {
        symbolizer = `
            <PolygonSymbolizer>
              <Fill>
                <CssParameter name="fill">${fill}</CssParameter>
                <CssParameter name="fill-opacity">${opacity}</CssParameter>
              </Fill>
              <Stroke>
                <CssParameter name="stroke">${stroke}</CssParameter>
                <CssParameter name="stroke-width">${strokeWidth}</CssParameter>
              </Stroke>
            </PolygonSymbolizer>`;
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<StyledLayerDescriptor version="1.0.0" xmlns="http://www.opengis.net/sld" xmlns:ogc="http://www.opengis.net/ogc"
  xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.opengis.net/sld http://schemas.opengis.net/sld/1.0.0/StyledLayerDescriptor.xsd">
  <NamedLayer>
    <Name>${layerName}</Name>
    <UserStyle>
      <FeatureTypeStyle>
        <Rule>${symbolizer}</Rule>
      </FeatureTypeStyle>
    </UserStyle>
  </NamedLayer>
</StyledLayerDescriptor>`;
}

/**
 * Export layer features as GeoJSON collection
 */
export async function exportLayerAsGeoJSON(tenantId: string, layerId: string) {
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(and(eq(mapLayers.id, layerId), eq(mapLayers.tenantId, tenantId)))
        .limit(1);

    if (!layer) throw new Error('Layer not found');

    const features = await db
        .select({
            id: mapFeatures.id,
            properties: mapFeatures.properties,
            geom: sql<string>`ST_AsGeoJSON(geom)::json`
        })
        .from(mapFeatures)
        .where(eq(mapFeatures.layerId, layerId));

    return {
        type: 'FeatureCollection',
        name: layer.name,
        features: features.map((f) => ({
            type: 'Feature',
            id: f.id,
            geometry: f.geom,
            properties: f.properties
        }))
    };
}

/**
 * Get the schema (custom fields) for a layer
 */
export async function getLayerSchema(layerId: string) {
    return await db
        .select()
        .from(layerSchemas)
        .where(eq(layerSchemas.layerId, layerId))
        .orderBy(layerSchemas.order);
}

/**
 * Update/Save the schema for a layer
 */
export async function updateLayerSchema(layerId: string, fields: any[]) {
    await db.transaction(async (tx) => {
        // Delete existing fields
        await tx.delete(layerSchemas).where(eq(layerSchemas.layerId, layerId));

        // Insert new fields
        if (fields.length > 0) {
            await tx.insert(layerSchemas).values(
                fields.map((f, index) => ({
                    layerId,
                    fieldName: f.fieldName,
                    displayName: f.displayName,
                    fieldType: f.fieldType || 'text',
                    options: f.options || null,
                    isRequired: f.isRequired || false,
                    order: f.order || index
                }))
            );
        }
    });

    return { success: true };
}

/**
 * Save (Create or Update) a single GIS feature
 */
export async function saveFeature(
    tenantId: string,
    feature: {
        id?: string;
        layerId: string;
        geometry: any;
        properties: any;
        userId?: string;
    }
) {
    const { id, layerId, geometry, properties, userId } = feature;

    let resultId = id;

    if (id) {
        // Update existing
        await db
            .update(mapFeatures)
            .set({
                geom: sql`ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(geometry)}), 4326)`,
                properties: properties,
                updatedAt: new Date()
            })
            .where(eq(mapFeatures.id, id));

        await logAction({
            tenantId,
            userId,
            action: AuditAction.UPDATE,
            entity: AuditEntity.FEATURE,
            entityId: id,
            metadata: { layerId }
        });
    } else {
        // Create new
        const [newFeature] = await db
            .insert(mapFeatures)
            .values({
                layerId,
                geom: sql`ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(geometry)}), 4326)`,
                properties: properties,
                createdBy: userId
            })
            .returning();

        resultId = newFeature.id;

        await updateTenantUsage(tenantId);

        await logAction({
            tenantId,
            userId,
            action: AuditAction.CREATE,
            entity: AuditEntity.FEATURE,
            entityId: resultId,
            metadata: { layerId }
        });
    }

    // Webhook
    await dispatchWebhook(tenantId, id ? WebhookEvent.FEATURE_UPDATED : WebhookEvent.FEATURE_CREATED, {
        id: resultId,
        layerId,
        properties
    });

    return { success: true, id: resultId };
}

/**
 * Delete a feature
 */
export async function deleteFeature(tenantId: string, featureId: string, userId?: string) {
    const [feature] = await db
        .select({ layerId: mapFeatures.layerId })
        .from(mapFeatures)
        .where(eq(mapFeatures.id, featureId))
        .limit(1);

    if (!feature) throw new Error('Feature not found');

    await db.delete(mapFeatures).where(eq(mapFeatures.id, featureId));

    await updateTenantUsage(tenantId);

    await logAction({
        tenantId,
        userId,
        action: AuditAction.DELETE,
        entity: AuditEntity.FEATURE,
        entityId: featureId,
        metadata: { layerId: feature.layerId }
    });

    await dispatchWebhook(tenantId, WebhookEvent.FEATURE_DELETED, {
        id: featureId,
        layerId: feature.layerId
    });

    return { success: true };
}
