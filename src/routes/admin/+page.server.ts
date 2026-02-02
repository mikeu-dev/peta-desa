import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { tenants, users, mapLayers, mapFeatures, auditLogs } from '$lib/server/db/schema';
import { count, desc } from 'drizzle-orm';
import * as auth from '$lib/server/auth';

export const load: PageServerLoad = async () => {
    // Get stats
    const [tenantCount] = await db.select({ count: count() }).from(tenants);
    const [userCount] = await db.select({ count: count() }).from(users);
    const [layerCount] = await db.select({ count: count() }).from(mapLayers);
    const [featureCount] = await db.select({ count: count() }).from(mapFeatures);

    // Get recent activity
    const recentActivity = await db
        .select({
            action: auditLogs.action,
            entity: auditLogs.entity,
            createdAt: auditLogs.createdAt
        })
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(5);

    return {
        stats: {
            tenants: tenantCount.count,
            users: userCount.count,
            layers: layerCount.count,
            features: featureCount.count
        },
        recentActivity: recentActivity.map((a) => ({
            ...a,
            createdAt: a.createdAt.toLocaleString('id-ID')
        }))
    };
};

export const actions: Actions = {
    logout: async (event) => {
        if (event.locals.session) {
            await auth.invalidateSession(event.locals.session.id);
            auth.deleteSessionTokenCookie(event);
        }
        throw redirect(302, '/admin/login');
    }
};
