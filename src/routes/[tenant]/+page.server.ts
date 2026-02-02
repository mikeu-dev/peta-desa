import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, users, auditLogs } from '$lib/server/db/schema';
import { eq, count, desc } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent }) => {
    const { tenant } = await parent();

    // Get layers count
    const [layersResult] = await db
        .select({ count: count() })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenant.id));

    // Get features count (through layers)
    const [featuresResult] = await db
        .select({ count: count() })
        .from(mapFeatures)
        .innerJoin(mapLayers, eq(mapFeatures.layerId, mapLayers.id))
        .where(eq(mapLayers.tenantId, tenant.id));

    // Get users count
    const [usersResult] = await db
        .select({ count: count() })
        .from(users)
        .where(eq(users.tenantId, tenant.id));

    // Get recent layers
    const recentLayers = await db
        .select({
            id: mapLayers.id,
            name: mapLayers.name,
            geometryType: mapLayers.geometryType,
            isPublic: mapLayers.isPublic,
            createdAt: mapLayers.createdAt
        })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenant.id))
        .orderBy(desc(mapLayers.createdAt))
        .limit(5);

    // Get recent activity
    const recentActivity = await db
        .select({
            action: auditLogs.action,
            entity: auditLogs.entity,
            createdAt: auditLogs.createdAt
        })
        .from(auditLogs)
        .where(eq(auditLogs.tenantId, tenant.id))
        .orderBy(desc(auditLogs.createdAt))
        .limit(10);

    return {
        stats: {
            layers: layersResult?.count || 0,
            features: featuresResult?.count || 0,
            users: usersResult?.count || 0
        },
        recentLayers: recentLayers.map((l) => ({
            ...l,
            createdAt: l.createdAt.toLocaleDateString('id-ID')
        })),
        recentActivity: recentActivity.map((a) => ({
            ...a,
            createdAt: a.createdAt.toLocaleDateString('id-ID')
        }))
    };
};
