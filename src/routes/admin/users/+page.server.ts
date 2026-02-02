import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users, tenants } from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
    const allUsers = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            status: users.status,
            lastLogin: users.lastLogin,
            tenantId: users.tenantId,
            tenantName: tenants.name
        })
        .from(users)
        .leftJoin(tenants, eq(users.tenantId, tenants.id))
        .orderBy(desc(users.createdAt));

    return {
        users: allUsers.map((u) => ({
            ...u,
            lastLogin: u.lastLogin?.toLocaleDateString('id-ID') || null
        }))
    };
};
