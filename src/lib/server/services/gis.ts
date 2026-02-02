/**
 * GIS Import/Export Service
 * Handle importing and exporting GIS data in various formats
 */

import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, tenants } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import { canAddFeatures, updateTenantUsage } from './usage';
import { logAction, AuditAction, AuditEntity } from './audit';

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
    imported: number;
    skipped: number;
    errors: string[];
}

interface ExportResult {
    success: boolean;
    data?: GeoJSONFeatureCollection;
    error?: string;
}

/**
 * Validate GeoJSON structure
 */
function validateGeoJSON(data: unknown): { valid: boolean; error?: string } {
    if (!data || typeof data !== 'object') {
        return { valid: false, error: 'Invalid JSON structure' };
    }

    const obj = data as Record<string, unknown>;

    if (obj.type === 'FeatureCollection') {
        if (!Array.isArray(obj.features)) {
            return { valid: false, error: 'FeatureCollection must have features array' };
        }
        return { valid: true };
    }

    if (obj.type === 'Feature') {
        if (!obj.geometry || typeof obj.geometry !== 'object') {
            return { valid: false, error: 'Feature must have geometry' };
        }
        return { valid: true };
    }

    // Check if it's a geometry directly
    const geometryTypes = ['Point', 'LineString', 'Polygon', 'MultiPoint', 'MultiLineString', 'MultiPolygon'];
    if (geometryTypes.includes(obj.type as string)) {
        return { valid: true };
    }

    return { valid: false, error: 'Unknown GeoJSON type' };
}

/**
 * Convert GeoJSON geometry type to layer geometry type
 */
function getLayerGeometryType(geojsonType: string): string {
    const mapping: Record<string, string> = {
        'Point': 'POINT',
        'MultiPoint': 'MULTIPOINT',
        'LineString': 'LINESTRING',
        'MultiLineString': 'MULTILINESTRING',
        'Polygon': 'POLYGON',
        'MultiPolygon': 'MULTIPOLYGON'
    };
    return mapping[geojsonType] || 'GEOMETRY';
}

/**
 * Import GeoJSON data into a layer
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
        imported: 0,
        skipped: 0,
        errors: []
    };

    // Validate GeoJSON
    const validation = validateGeoJSON(data);
    if (!validation.valid) {
        result.errors.push(validation.error!);
        return result;
    }

    // Normalize to FeatureCollection
    let features: GeoJSONFeature[] = [];
    const geoData = data as Record<string, unknown>;

    if (geoData.type === 'FeatureCollection') {
        features = (geoData as unknown as GeoJSONFeatureCollection).features;
    } else if (geoData.type === 'Feature') {
        features = [geoData as unknown as GeoJSONFeature];
    } else {
        // It's a geometry, wrap it
        features = [{
            type: 'Feature',
            geometry: geoData as GeoJSONFeature['geometry'],
            properties: {}
        }];
    }

    if (features.length === 0) {
        result.errors.push('No features to import');
        return result;
    }

    // Check usage limits
    const limitCheck = await canAddFeatures(tenantId, features.length);
    if (!limitCheck.allowed) {
        result.errors.push(limitCheck.message!);
        return result;
    }

    // Verify layer exists and belongs to tenant
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId))
        .limit(1);

    if (!layer || layer.tenantId !== tenantId) {
        result.errors.push('Layer not found');
        return result;
    }

    // Delete existing features if replace mode
    if (options.replace) {
        await db.delete(mapFeatures).where(eq(mapFeatures.layerId, layerId));
    }

    // Import features
    for (const feature of features) {
        try {
            const geomJson = JSON.stringify(feature.geometry);

            await db.insert(mapFeatures).values({
                layerId,
                geom: sql`ST_GeomFromGeoJSON(${geomJson}::jsonb)`,
                properties: feature.properties || {}
            });

            result.imported++;
        } catch (error) {
            result.skipped++;
            result.errors.push(`Failed to import feature: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    // Update usage
    await updateTenantUsage(tenantId);

    // Audit log
    await logAction({
        tenantId,
        userId,
        action: AuditAction.IMPORT,
        entity: AuditEntity.LAYER,
        entityId: layerId,
        metadata: {
            featuresImported: result.imported,
            featuresSkipped: result.skipped,
            replace: options.replace
        }
    });

    result.success = result.imported > 0;
    return result;
}

/**
 * Export layer data as GeoJSON
 */
export async function exportLayerAsGeoJSON(
    tenantId: string,
    layerId: string
): Promise<ExportResult> {
    // Verify layer exists and belongs to tenant
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, layerId))
        .limit(1);

    if (!layer || layer.tenantId !== tenantId) {
        return { success: false, error: 'Layer not found' };
    }

    // Get features with geometry as GeoJSON
    const features = await db
        .select({
            id: mapFeatures.id,
            geometry: sql<string>`ST_AsGeoJSON(geom)::jsonb`,
            properties: mapFeatures.properties
        })
        .from(mapFeatures)
        .where(eq(mapFeatures.layerId, layerId));

    const geojson: GeoJSONFeatureCollection = {
        type: 'FeatureCollection',
        features: features.map(f => ({
            type: 'Feature',
            geometry: f.geometry as unknown as GeoJSONFeature['geometry'],
            properties: {
                id: f.id,
                ...(f.properties as Record<string, unknown>)
            }
        }))
    };

    return { success: true, data: geojson };
}

/**
 * Create a new layer from imported GeoJSON
 */
export async function createLayerFromGeoJSON(
    tenantId: string,
    name: string,
    data: unknown,
    userId?: string
): Promise<{ success: boolean; layerId?: string; importResult?: ImportResult; error?: string }> {
    // Validate GeoJSON
    const validation = validateGeoJSON(data);
    if (!validation.valid) {
        return { success: false, error: validation.error };
    }

    // Get features to determine geometry type
    let features: GeoJSONFeature[] = [];
    const geoData = data as Record<string, unknown>;

    if (geoData.type === 'FeatureCollection') {
        features = (geoData as unknown as GeoJSONFeatureCollection).features;
    } else if (geoData.type === 'Feature') {
        features = [geoData as unknown as GeoJSONFeature];
    } else { }

    if (features.length === 0) {
        return { success: false, error: 'No features to import' };
    }

    // Determine geometry type from first feature
    const firstGeomType = features[0].geometry.type;
    const layerGeomType = getLayerGeometryType(firstGeomType);

    // Generate slug
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    // Create layer
    const [newLayer] = await db
        .insert(mapLayers)
        .values({
            tenantId,
            name,
            slug,
            geometryType: layerGeomType,
            isPublic: false,
            createdBy: userId
        })
        .returning();

    // Audit log for layer creation
    await logAction({
        tenantId,
        userId,
        action: AuditAction.CREATE,
        entity: AuditEntity.LAYER,
        entityId: newLayer.id,
        metadata: { name, geometryType: layerGeomType }
    });

    // Import features
    const importResult = await importGeoJSON(tenantId, newLayer.id, data, userId);

    return {
        success: true,
        layerId: newLayer.id,
        importResult
    };
}
/**
 * Update layer styling
 */
export async function updateLayerStyle(layerId: string, style: any, tenantId: string, userId?: string) {
    await db
        .update(mapLayers)
        .set({ style })
        .where(eq(mapLayers.id, layerId));

    // Audit log
    await logAction({
        tenantId,
        userId,
        action: AuditAction.STYLE_UPDATE,
        entity: AuditEntity.LAYER,
        entityId: layerId,
        metadata: { style }
    });
}

/**
 * Generate SLD XML for a layer based on its style and geometry type
 */
export function generateSLD(layerName: string, geometryType: string, style: any): string {
    const fill = style.fill || '#3b82f6';
    const stroke = style.stroke || '#2563eb';
    const strokeWidth = style.strokeWidth || 2;
    const opacity = style.opacity || 0.7;
    const pointSize = style.pointSize || 6;

    let symbolizer = '';

    if (geometryType.includes('POINT')) {
        symbolizer = `
          <PointSymbolizer>
            <Graphic>
              <Mark>
                <WellKnownName>circle</WellKnownName>
                <Fill>
                  <CssParameter name="fill">${fill}</CssParameter>
                  <CssParameter name="fill-opacity">${opacity}</CssParameter>
                </Fill>
                <Stroke>
                  <CssParameter name="stroke">${stroke}</CssParameter>
                  <CssParameter name="stroke-width">${strokeWidth}</CssParameter>
                </Stroke>
              </Mark>
              <Size>${pointSize}</Size>
            </Graphic>
          </PointSymbolizer>`;
    } else if (geometryType.includes('LINE')) {
        symbolizer = `
          <LineSymbolizer>
            <Stroke>
              <CssParameter name="stroke">${stroke}</CssParameter>
              <CssParameter name="stroke-width">${strokeWidth}</CssParameter>
              <CssParameter name="stroke-opacity">${opacity}</CssParameter>
            </Stroke>
          </LineSymbolizer>`;
    } else {
        // Default to Polygon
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
<StyledLayerDescriptor version="1.0.0" 
  xsi:schemaLocation="http://www.opengis.net/sld StyledLayerDescriptor.xsd" 
  xmlns="http://www.opengis.net/sld" 
  xmlns:ogc="http://www.opengis.net/ogc" 
  xmlns:xlink="http://www.w3.org/1999/xlink" 
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <NamedLayer>
    <Name>${layerName}</Name>
    <UserStyle>
      <Title>Default Style</Title>
      <FeatureTypeStyle>
        <Rule>
          <Name>Rule 1</Name>
          ${symbolizer}
        </Rule>
      </FeatureTypeStyle>
    </UserStyle>
  </NamedLayer>
</StyledLayerDescriptor>`;
}
