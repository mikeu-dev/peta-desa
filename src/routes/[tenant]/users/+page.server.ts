import { db } from '$lib/server/db';
import { users, roles, userRoles, tenants } from '$lib/server/db/schema';
import { error, redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { eq, and, sql } from 'drizzle-orm';
import * as rbac from '$lib/server/services/rbac';
import { createInvitation, getTenantInvitations } from '$lib/server/services/invitations';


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
    const invitations = await getTenantInvitations(tenant.id);

    return {
        tenant,
        users: usersWithRoles,
        allRoles,
        invitations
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
    },

    invite: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const email = formData.get('email') as string;
        const roleId = formData.get('roleId') as string;

        if (!email || !roleId) {
            return fail(400, { message: 'Email and Role are required' });
        }

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        try {
            const token = await createInvitation(tenant.id, email, roleId, locals.user.id);

            // In a real app, send email here. For MVP, we provide the link.
            const inviteUrl = `${request.url.split('/')[0]}//${request.url.split('/')[2]}/invite/${token}`;

            return {
                success: true,
                message: 'Undangan berhasil dibuat!',
                inviteUrl
            };
        } catch (err: any) {
            console.error('Invite Error:', err);
            return fail(500, { message: 'Gagal membuat undangan' });
        }
    },

    removeUser: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const userId = formData.get('userId') as string;

        if (userId === locals.user.id) {
            return fail(400, { message: 'You cannot remove yourself' });
        }

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        // Delete user roles first
        await db.delete(userRoles).where(eq(userRoles.userId, userId));

        // Remove tenant association
        await db
            .update(users)
            .set({ tenantId: null })
            .where(eq(users.id, userId));

        return { success: true, message: 'Anggota tim berhasil dihapus' };
    }

};
