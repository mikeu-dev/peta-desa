import { fail, type Actions } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { systemConfigs } from '$lib/server/db/schema';
import { inArray } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const GENERAL_KEYS = [
    'app_name',
    'support_email',
    'maintenance_mode'
];

export const load: PageServerLoad = async () => {
    const configs = await db
        .select()
        .from(systemConfigs)
        .where(inArray(systemConfigs.key, GENERAL_KEYS));

    const settings: Record<string, string> = {};
    configs.forEach((c) => {
        settings[c.key] = c.value || '';
    });

    return {
        settings
    };
};

export const actions: Actions = {
    save: async ({ request }) => {
        const formData = await request.formData();

        const appName = formData.get('app_name') as string;
        const supportEmail = formData.get('support_email') as string;
        const maintenanceMode = formData.get('maintenance_mode') === 'on' ? 'true' : 'false';

        try {
            // Upsert each config
            const updates = [
                { key: 'app_name', value: appName },
                { key: 'support_email', value: supportEmail },
                { key: 'maintenance_mode', value: maintenanceMode }
            ];

            for (const update of updates) {
                await db.insert(systemConfigs)
                    .values({ key: update.key, value: update.value, isSecret: false })
                    .onConflictDoUpdate({ target: systemConfigs.key, set: { value: update.value } });
            }

            return { success: true };
        } catch (error) {
            console.error(error);
            return fail(500, { message: 'Failed to save general settings' });
        }
    }
};
