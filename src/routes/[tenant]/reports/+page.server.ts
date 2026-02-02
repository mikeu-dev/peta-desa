import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { eq } from 'drizzle-orm';
import { getTenantReports, updateReportStatus } from '$lib/server/services/public-reports';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    // Check permission - we use 'layers:manage' as a proxy for report management for now
    if (!locals.user.permissions.includes('layers:manage')) {
        throw error(403, 'Forbidden');
    }

    const reports = await getTenantReports(tenant.id);

    return {
        tenant,
        reports
    };
};

export const actions: Actions = {
    updateStatus: async ({ request, locals }) => {
        if (!locals.user?.permissions.includes('layers:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const reportId = formData.get('reportId') as string;
        const status = formData.get('status') as string;
        const adminNotes = formData.get('adminNotes') as string;

        if (!reportId || !status) {
            return { success: false, message: 'Missing reportId or status' };
        }

        await updateReportStatus(reportId, status, adminNotes);

        return { success: true, message: 'Status laporan berhasil diperbarui' };
    }
};
