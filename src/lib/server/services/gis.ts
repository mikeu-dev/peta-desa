/**
 * GIS Import/Export Service
 * Handle importing and exporting GIS data in various formats
 */

import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, tenants } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import { canAddFeatures, updateTenantUsage } from './usage';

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
    data: unknown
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
            isPublic: false
        })
        .returning();

    // Import features
    const importResult = await importGeoJSON(tenantId, newLayer.id, data);

    return {
        success: true,
        layerId: newLayer.id,
        importResult
    };
}
