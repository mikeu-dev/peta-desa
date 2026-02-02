import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eq } from 'drizzle-orm';
import { getVillageSummary, getLayerStats, getReportStats } from '$lib/server/services/reporting';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    const summary = await getVillageSummary(tenant.id);
    const geometryStats = await getLayerStats(tenant.id);
    const reportStats = await getReportStats(tenant.id);

    return {
        tenant,
        summary,
        geometryStats,
        reportStats,
        generatedAt: new Date().toISOString()
    };
};
