import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { submitReport } from '$lib/server/services/public-reports';

export const POST: RequestHandler = async ({ request }) => {
    try {
        const payload = await request.json();

        const { tenantId, reporterName, reporterContact, category, description, longitude, latitude } = payload;

        if (!tenantId || !category || !description || longitude === undefined || latitude === undefined) {
            return json({ status: 'error', message: 'Missing required fields' }, { status: 400 });
        }

        const report = await submitReport({
            tenantId,
            reporterName,
            reporterContact,
            category,
            description,
            longitude,
            latitude
        });

        return json({
            status: 'ok',
            message: 'Laporan berhasil dikirim. Terima kasih atas partisipasi Anda.',
            data: { id: report.id }
        });
    } catch (err) {
        console.error('Submit Report Error:', err);
        return json({ status: 'error', message: 'Gagal mengirim laporan' }, { status: 500 });
    }
};
