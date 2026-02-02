import { fail, type Actions } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { systemConfigs } from '$lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const PAYMENT_KEYS = [
    'midtrans_server_key',
    'midtrans_client_key',
    'midtrans_is_production'
];

export const load: PageServerLoad = async () => {
    // Fetch configs
    const configs = await db
        .select()
        .from(systemConfigs)
        .where(inArray(systemConfigs.key, PAYMENT_KEYS));

    // Map to object
    const settings: Record<string, string> = {};
    configs.forEach((c) => {
        // Mask server key if it exists
        if (c.key === 'midtrans_server_key' && c.value) {
            settings[c.key] = c.value.substring(0, 6) + '****************';
        } else {
            settings[c.key] = c.value || '';
        }
    });

    return {
        settings
    };
};

export const actions: Actions = {
    save: async ({ request }) => {
        const formData = await request.formData();

        const serverKey = formData.get('midtrans_server_key') as string;
        const clientKey = formData.get('midtrans_client_key') as string;
        const isProduction = formData.get('midtrans_is_production') === 'on' ? 'true' : 'false';

        // Only update server key if it's not the masked version (i.e., user entered new one)
        // A naive check: if it contains asterisks, ignore update
        const shouldUpdateServerKey = serverKey && !serverKey.includes('****');

        try {
            // Update Client Key
            await db.insert(systemConfigs)
                .values({ key: 'midtrans_client_key', value: clientKey, isSecret: false })
                .onConflictDoUpdate({ target: systemConfigs.key, set: { value: clientKey } });

            // Update Is Production
            await db.insert(systemConfigs)
                .values({ key: 'midtrans_is_production', value: isProduction, isSecret: false })
                .onConflictDoUpdate({ target: systemConfigs.key, set: { value: isProduction } });

            // Update Server Key (only if changed)
            if (shouldUpdateServerKey) {
                await db.insert(systemConfigs)
                    .values({ key: 'midtrans_server_key', value: serverKey, isSecret: true })
                    .onConflictDoUpdate({ target: systemConfigs.key, set: { value: serverKey } });
            }

            return { success: true };
        } catch (error) {
            console.error(error);
            return fail(500, { message: 'Failed to save payment settings' });
        }
    }
};
