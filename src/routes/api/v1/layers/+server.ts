import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { mapLayers } from '$lib/server/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';

// Schema for layer creation
const createLayerSchema = z.object({
    name: z.string().min(1),
    slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
    geometryType: z.enum(['POINT', 'LINESTRING', 'POLYGON']),
    isPublic: z.boolean().optional().default(false)
});

/**
 * GET /api/v1/layers
 * List all layers for the tenant
 */
export const GET: RequestHandler = async ({ locals }) => {
    if (!locals.user || !locals.user.tenantId) throw error(401, 'Unauthorized');

    const tenantId = locals.user.tenantId;

    const layers = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenantId))
        .orderBy(desc(mapLayers.createdAt));

    return json(layers);
};

/**
 * POST /api/v1/layers
 * Create a new layer
 */
export const POST: RequestHandler = async ({ locals, request }) => {
    if (!locals.user || !locals.user.tenantId) throw error(401, 'Unauthorized');
    if (!locals.user.permissions.includes('layers:manage')) throw error(403, 'Forbidden');

    const tenantId = locals.user.tenantId;
    const userId = locals.user.id;

    try {
        const body = await request.json();
        const parsed = createLayerSchema.safeParse(body);

        if (!parsed.success) {
            return json({
                error: 'Validation failed',
                details: parsed.error.flatten()
            }, { status: 400 });
        }

        // Check if slug exists for this tenant
        const [existing] = await db
            .select()
            .from(mapLayers)
            .where(and(
                eq(mapLayers.tenantId, tenantId),
                eq(mapLayers.slug, parsed.data.slug)
            ))
            .limit(1);

        if (existing) {
            return json({ error: 'Layer slug already exists' }, { status: 409 });
        }

        const [newLayer] = await db
            .insert(mapLayers)
            .values({
                tenantId,
                name: parsed.data.name,
                slug: parsed.data.slug,
                geometryType: parsed.data.geometryType,
                isPublic: parsed.data.isPublic,
                createdBy: userId
            })
            .returning();

        // Log action
        const { logAction, AuditAction, AuditEntity } = await import('$lib/server/services/audit');
        await logAction({
            tenantId,
            userId,
            action: AuditAction.CREATE,
            entity: AuditEntity.LAYER,
            entityId: newLayer.id,
            metadata: { name: newLayer.name, via: 'api' }
        });

        return json(newLayer, { status: 201 });
    } catch (e) {
        console.error('API Layer creation error:', e);
        return json({ error: 'Internal server error' }, { status: 500 });
    }
};
