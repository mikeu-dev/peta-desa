import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, featureVersions } from '$lib/server/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { z } from 'zod';

// Schema for feature creation/update
const featureSchema = z.object({
    geometry: z.object({
        type: z.string(),
        coordinates: z.any()
    }),
    properties: z.record(z.string(), z.any()).optional().default({})
});

/**
 * GET /api/v1/layers/[id]/features
 * List all features in a layer
 */
export const GET: RequestHandler = async ({ locals, params }) => {
    if (!locals.user || !locals.user.tenantId) throw error(401, 'Unauthorized');

    const layerId = params.id as string;
    const tenantId = locals.user.tenantId;

    // Verify layer belongs to tenant
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(and(
            eq(mapLayers.id, layerId),
            eq(mapLayers.tenantId, tenantId)
        ))
        .limit(1);

    if (!layer) throw error(404, 'Layer not found');

    const features = await db
        .select({
            id: mapFeatures.id,
            properties: mapFeatures.properties,
            createdAt: mapFeatures.createdAt,
            geom: sql<string>`ST_AsGeoJSON(geom)::json`
        })
        .from(mapFeatures)
        .where(eq(mapFeatures.layerId, layerId))
        .orderBy(desc(mapFeatures.createdAt));

    return json({
        type: 'FeatureCollection',
        features: features.map(f => ({
            type: 'Feature',
            id: f.id,
            geometry: f.geom,
            properties: f.properties
        }))
    });
};

/**
 * POST /api/v1/layers/[id]/features
 * Add a new feature
 */
export const POST: RequestHandler = async ({ locals, params, request }) => {
    if (!locals.user || !locals.user.tenantId) throw error(401, 'Unauthorized');
    if (!locals.user.permissions.includes('layers:manage')) throw error(403, 'Forbidden');

    const layerId = params.id as string;
    const tenantId = locals.user.tenantId;
    const userId = locals.user.id;

    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(and(
            eq(mapLayers.id, layerId),
            eq(mapLayers.tenantId, tenantId)
        ))
        .limit(1);

    if (!layer) throw error(404, 'Layer not found');

    try {
        const body = await request.json();
        const parsed = featureSchema.safeParse(body);

        if (!parsed.success) {
            return json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
        }

        // Insert feature using PostGIS ST_GeomFromGeoJSON
        const [newFeature] = await db
            .insert(mapFeatures)
            .values({
                layerId,
                geom: sql`ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(parsed.data.geometry)}), 4326)`,
                properties: parsed.data.properties,
                createdBy: userId
            })
            .returning();

        // Create initial version if versioning enabled
        if (layer.isVersioned) {
            await db.insert(featureVersions).values({
                featureId: newFeature.id,
                geom: sql`ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(parsed.data.geometry)}), 4326)`,
                properties: parsed.data.properties,
                version: 1,
                editedBy: userId,
                editReason: 'Initial creation via API'
            });
        }

        return json({
            message: 'Feature created',
            id: newFeature.id
        }, { status: 201 });

    } catch (e) {
        console.error('API Feature creation error:', e);
        return json({ error: 'Invalid geometry or data format' }, { status: 400 });
    }
};
