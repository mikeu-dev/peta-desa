import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { tenants, users, mapLayers, mapFeatures, auditLogs } from '$lib/server/db/schema';
import { count, desc } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
    // Get stats
    const [tenantCount] = await db.select({ count: count() }).from(tenants);
    const [userCount] = await db.select({ count: count() }).from(users);
    const [layerCount] = await db.select({ count: count() }).from(mapLayers);
    const [featureCount] = await db.select({ count: count() }).from(mapFeatures);

    // Get recent activity
    const recentActivity = await db
        .select({
            action: auditLogs.action,
            entity: auditLogs.entity,
            createdAt: auditLogs.createdAt
        })
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(5);

    return {
        stats: {
            tenants: tenantCount.count,
            users: userCount.count,
            layers: layerCount.count,
            features: featureCount.count
        },
        recentActivity: recentActivity.map((a) => ({
            ...a,
            createdAt: a.createdAt.toLocaleString('id-ID')
        }))
    };
};
