import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';
import { desc } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
    const allTenants = await db
        .select()
        .from(tenants)
        .orderBy(desc(tenants.createdAt));

    return {
        tenants: allTenants.map((t) => ({
            ...t,
            createdAt: t.createdAt.toLocaleDateString('id-ID')
        }))
    };
};
