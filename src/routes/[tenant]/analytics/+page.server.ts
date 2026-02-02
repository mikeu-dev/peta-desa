import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, users, tenantUsage, tenants, auditLogs } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eq, count, sql, desc, and } from 'drizzle-orm';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    // Current Usage
    const [usage] = await db
        .select()
        .from(tenantUsage)
        .where(eq(tenantUsage.tenantId, tenant.id))
        .limit(1);

    // Features by layer
    const layerStats = await db
        .select({
            layerId: mapLayers.id,
            layerName: mapLayers.name,
            featureCount: count(mapFeatures.id)
        })
        .from(mapLayers)
        .leftJoin(mapFeatures, eq(mapLayers.id, mapFeatures.layerId))
        .where(eq(mapLayers.tenantId, tenant.id))
        .groupBy(mapLayers.id, mapLayers.name)
        .orderBy(desc(count(mapFeatures.id)));

    // Recent Activities (from Audit Logs)
    const recentActivities = await db
        .select({
            date: sql<string>`DATE(created_at)`,
            count: count()
        })
        .from(auditLogs)
        .where(and(
            eq(auditLogs.tenantId, tenant.id),
            sql`created_at > NOW() - INTERVAL '7 days'`
        ))
        .groupBy(sql`DATE(created_at)`)
        .orderBy(sql`DATE(created_at)`);

    // Reporting Service Data (Phase 8.2)
    const { getReportStats, getLayerStats } = await import('$lib/server/services/reporting');
    const reportStats = await getReportStats(tenant.id);
    const geometryStats = await getLayerStats(tenant.id);

    // Storage Distribution (Simulated for now, would need actual file sizes)
    const storageData = [
        { category: 'GIS Layers', value: usage?.usedStorageMb || 0, color: 'bg-primary' },
        { category: 'Other', value: 0, color: 'bg-secondary' }
    ];

    return {
        tenant,
        stats: {
            totalLayers: usage?.totalLayers || 0,
            totalFeatures: usage?.totalFeatures || 0,
            usedStorageMb: usage?.usedStorageMb || 0,
            maxStorageMb: 100 // Default for free plan, should get from subscription
        },
        layerStats,
        activityTrend: recentActivities,
        storageData,
        reportStats,
        geometryStats
    };
};

