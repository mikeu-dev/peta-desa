import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getLayerSchema, updateLayerSchema } from '$lib/server/services/gis';
import { db } from '$lib/server/db';
import { mapLayers } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const GET: RequestHandler = async ({ params, locals }) => {
    if (!locals.user) return json({ error: 'Unauthorized' }, { status: 401 });

    // Check if layer exists
    const [layer] = await db
        .select()
        .from(mapLayers)
        .where(eq(mapLayers.id, params.id))
        .limit(1);

    if (!layer) return json({ error: 'Layer not found' }, { status: 404 });

    // For now assume middleware/context handles some tenant safety, 
    // but better to be explicit:
    const schema = await getLayerSchema(params.id);
    return json(schema);
};

export const PATCH: RequestHandler = async ({ params, locals, request }) => {
    if (!locals.user) return json({ error: 'Unauthorized' }, { status: 401 });

    const { fields } = await request.json();

    try {
        await updateLayerSchema(params.id, fields);
        return json({ success: true });
    } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
    }
};
