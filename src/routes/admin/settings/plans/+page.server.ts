import { fail, type Actions } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { subscriptionPlans } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
    const plans = await db.select().from(subscriptionPlans);

    // Convert features jsonb to string for simpler checking if needed, or keep as object
    return {
        plans
    };
};

export const actions: Actions = {
    create: async ({ request }) => {
        const formData = await request.formData();
        const name = formData.get('name') as string;
        const maxUsers = Number(formData.get('maxUsers'));
        const maxDesa = Number(formData.get('maxDesa'));
        const maxLayers = Number(formData.get('maxLayers'));
        const maxFeatures = Number(formData.get('maxFeatures'));
        const maxStorageMb = Number(formData.get('maxStorageMb'));
        const allowPublicMap = formData.get('allowPublicMap') === 'on';

        // Basic validation
        if (!name) {
            return fail(400, { message: 'Plan Name is required' });
        }

        try {
            await db.insert(subscriptionPlans).values({
                name,
                maxUsers: maxUsers || 1,
                maxDesa: maxDesa || 1,
                maxLayers: maxLayers || 5, // Default reasonable values
                maxFeatures: maxFeatures || 1000,
                maxStorageMb: maxStorageMb || 100,
                allowPublicMap,
                features: {} // Default empty features object
            });

            return { success: true };
        } catch (error) {
            console.error(error);
            return fail(500, { message: 'Failed to create plan' });
        }
    },

    delete: async ({ request }) => {
        const formData = await request.formData();
        const id = formData.get('id') as string;

        if (!id) {
            return fail(400, { message: 'ID is required' });
        }

        // Check if any tenants are using this plan before deleting (optional safety but good practice)
        // Skipping for now to keep it simple as per request or we can add a simple try/catch
        try {
            await db.delete(subscriptionPlans).where(eq(subscriptionPlans.id, id));
            return { success: true };
        } catch (error) {
            console.error(error);
            return fail(500, { message: 'Failed to delete plan. It might be in use.' });
        }
    }
};
