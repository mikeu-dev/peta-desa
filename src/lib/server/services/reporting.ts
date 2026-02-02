/**
 * Reporting & Analytics Service
 * Aggregates GIS and Tenant data for visualization and reporting
 */

import { db } from '$lib/server/db';
import { mapLayers, mapFeatures, publicReports } from '$lib/server/db/schema';
import { eq, sql, count } from 'drizzle-orm';

/**
 * Get distribution of layer geometry types
 */
export async function getLayerStats(tenantId: string) {
    const stats = await db
        .select({
            type: mapLayers.geometryType,
            count: count()
        })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenantId))
        .groupBy(mapLayers.geometryType);

    return stats;
}

/**
 * Get distribution of public reports by category
 */
export async function getReportStats(tenantId: string) {
    const stats = await db
        .select({
            category: publicReports.category,
            count: count()
        })
        .from(publicReports)
        .where(eq(publicReports.tenantId, tenantId))
        .groupBy(publicReports.category);

    return stats;
}

/**
 * Get recent activity trends (layers & reports)
 */
export async function getActivityTrend(tenantId: string) {
    // Last 30 days layer creation
    const layerTrend = await db.execute(sql`
        SELECT 
            date_trunc('day', created_at) as day,
            count(*) as count
        FROM map_layers
        WHERE tenant_id = ${tenantId} 
          AND created_at > now() - interval '30 days'
        GROUP BY day
        ORDER BY day ASC
    `);

    return {
        layers: layerTrend
    };
}

/**
 * Get summarized village statistics (Total layers, features, reports)
 */
export async function getVillageSummary(tenantId: string) {
    const [layerCount] = await db
        .select({ value: count() })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenantId));

    const [reportCount] = await db
        .select({ value: count() })
        .from(publicReports)
        .where(eq(publicReports.tenantId, tenantId));

    // For features, we need a count across all layers of the tenant
    const [featureCount] = await db
        .select({ value: count() })
        .from(mapFeatures)
        .innerJoin(mapLayers, eq(mapFeatures.layerId, mapLayers.id))
        .where(eq(mapLayers.tenantId, tenantId));

    return {
        layers: Number(layerCount.value),
        reports: Number(reportCount.value),
        features: Number(featureCount.value)
    };
}
