/**
 * Public Report Service
 * Handles citizen crowdsourced reports
 */

import { db } from '$lib/server/db';
import { publicReports } from '$lib/server/db/schema';
import { eq, and, sql } from 'drizzle-orm';

export interface CreateReportOptions {
    tenantId: string;
    reporterName?: string;
    reporterContact?: string;
    category: string;
    description: string;
    longitude: number;
    latitude: number;
    photoUrl?: string;
}

/**
 * Submit a new public report
 */
export async function submitReport(options: CreateReportOptions) {
    const { longitude, latitude, ...data } = options;

    const [result] = await db.insert(publicReports).values({
        ...data,
        geom: sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)`
    }).returning();

    return result;
}

/**
 * Get reports for a tenant
 */
export async function getTenantReports(tenantId: string, status?: string) {
    const conditions = [eq(publicReports.tenantId, tenantId)];
    if (status) {
        conditions.push(eq(publicReports.status, status));
    }

    const query = db
        .select({
            id: publicReports.id,
            reporterName: publicReports.reporterName,
            category: publicReports.category,
            description: publicReports.description,
            status: publicReports.status,
            createdAt: publicReports.createdAt,
            geom: sql`ST_AsGeoJSON(${publicReports.geom})`.as('geom')
        })
        .from(publicReports)
        .where(and(...conditions));


    const reports = await query;

    return reports.map(r => ({
        ...r,
        geom: JSON.parse(r.geom as string)
    }));
}

/**
 * Update report status
 */
export async function updateReportStatus(reportId: string, status: string, adminNotes?: string) {
    await db
        .update(publicReports)
        .set({
            status,
            adminNotes,
            updatedAt: new Date()
        })
        .where(eq(publicReports.id, reportId));
}
