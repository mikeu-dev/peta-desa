import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { saveFeature, deleteFeature } from '$lib/server/services/gis';
import { db } from '$lib/server/db';
import { mapLayers } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const POST: RequestHandler = async ({ locals, request }) => {
    if (!locals.user) return json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { tenantId, layerId, geometry, properties } = body;

    if (!tenantId || !layerId || !geometry) {
        return json({ error: 'Missing required fields' }, { status: 400 });
    }

    try {
        const result = await saveFeature(tenantId, {
            layerId,
            geometry,
            properties,
            userId: locals.user.id
        });
        return json(result);
    } catch (err: any) {
        console.error('Save Feature Error:', err);
        return json({ error: err.message }, { status: 500 });
    }
};
