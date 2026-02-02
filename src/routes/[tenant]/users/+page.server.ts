import { db } from '$lib/server/db';
import { users, roles, userRoles, tenants } from '$lib/server/db/schema';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { eq, and, sql } from 'drizzle-orm';
import * as rbac from '$lib/server/services/rbac';

export const load: PageServerLoad = async ({ params, locals }) => {
    if (!locals.user) throw redirect(302, '/login');

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.slug, params.tenant))
        .limit(1);

    if (!tenant) throw error(404, 'Tenant not found');

    // Check permission
    if (!locals.user.permissions.includes('users:manage')) {
        throw error(403, 'Forbidden');
    }

    // Fetch all users for this tenant
    const tenantUsers = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            status: users.status,
            createdAt: users.createdAt
        })
        .from(users)
        .where(eq(users.tenantId, tenant.id));

    // Fetch roles for each user
    const usersWithRoles = await Promise.all(
        tenantUsers.map(async (user) => {
            const assignedRoles = await db
                .select({
                    id: roles.id,
                    name: roles.name
                })
                .from(userRoles)
                .innerJoin(roles, eq(userRoles.roleId, roles.id))
                .where(eq(userRoles.userId, user.id));

            return {
                ...user,
                roles: assignedRoles
            };
        })
    );

    const allRoles = await rbac.getTenantRoles(tenant.id);

    return {
        tenant,
        users: usersWithRoles,
        allRoles
    };
};

export const actions: Actions = {
    updateRoles: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const userId = formData.get('userId') as string;
        const roleIds = formData.getAll('roleIds') as string[];

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        await rbac.setUserRoles(userId, roleIds, tenant.id, locals.user.id);

        return { success: true, message: 'User roles updated successfully' };
    },

    updateStatus: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const userId = formData.get('userId') as string;
        const status = formData.get('status') as string;

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        await db
            .update(users)
            .set({ status })
            .where(eq(users.id, userId));

        // Manual audit log for status change
        const { logAction, AuditAction, AuditEntity } = await import('$lib/server/services/audit');
        await logAction({
            tenantId: tenant.id,
            userId: locals.user.id,
            action: status === 'active' ? AuditAction.UPDATE : AuditAction.UPDATE, // Could add ACTIVATE/SUSPEND to actions
            entity: AuditEntity.USER,
            entityId: userId,
            metadata: { status }
        });

        return { success: true, message: `User status updated to ${status}` };
    }
};
