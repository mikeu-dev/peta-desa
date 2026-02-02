import { db } from '$lib/server/db';
import { auditLogs, users, tenants } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eq, and, desc, ilike, or, sql } from 'drizzle-orm';

export const load: PageServerLoad = async ({ params, locals, url }) => {
    if (!locals.user) throw redirect(302, '/login');

    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;
    const search = url.searchParams.get('search') || '';
    const actionFilter = url.searchParams.get('action') || '';
    const entityFilter = url.searchParams.get('entity') || '';

    // Resolve tenant first to ensure security
    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');
    const tenantId = tenant.id;

    // Build query
    let whereClause = eq(auditLogs.tenantId, tenantId);

    if (search) {
        whereClause = and(whereClause, or(
            ilike(auditLogs.action, `%${search}%`),
            ilike(auditLogs.entity, `%${search}%`),
            ilike(auditLogs.metadata, `%${search}%`)
        )) as any;
    }

    if (actionFilter) {
        whereClause = and(whereClause, eq(auditLogs.action, actionFilter)) as any;
    }

    if (entityFilter) {
        whereClause = and(whereClause, eq(auditLogs.entity, entityFilter)) as any;
    }

    // Fetch logs with user info
    const logs = await db
        .select({
            id: auditLogs.id,
            action: auditLogs.action,
            entity: auditLogs.entity,
            entityId: auditLogs.entityId,
            metadata: auditLogs.metadata,
            ipAddress: auditLogs.ipAddress,
            createdAt: auditLogs.createdAt,
            userName: users.name,
            userEmail: users.email
        })
        .from(auditLogs)
        .leftJoin(users, eq(auditLogs.userId, users.id))
        .where(whereClause)
        .orderBy(desc(auditLogs.createdAt))
        .limit(limit)
        .offset(offset);

    // Get total count for pagination
    const [{ count: total }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(auditLogs)
        .where(whereClause);

    return {
        logs: logs.map(l => ({
            ...l,
            createdAt: l.createdAt.toISOString()
        })),
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        },
        filters: {
            search,
            action: actionFilter,
            entity: entityFilter
        }
    };
};
