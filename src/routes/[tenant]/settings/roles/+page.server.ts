import { db } from '$lib/server/db';
import { roles, permissions, tenants } from '$lib/server/db/schema';
import { getTenantRoles, getPermissions } from '$lib/server/services/rbac';
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { eq, and } from 'drizzle-orm';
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
    if (!locals.user.permissions.includes('users:manage') && !locals.user.permissions.includes('settings:manage')) {
        throw error(403, 'Forbidden');
    }

    const tenantRoles = await rbac.getTenantRoles(tenant.id);
    const allPermissions = await rbac.getPermissions();

    // Load permissions for each role
    const rolesWithPerms = await Promise.all(
        tenantRoles.map(async (role) => {
            const roleWithPerms = await rbac.getRoleWithPermissions(role.id);
            return roleWithPerms;
        })
    );

    return {
        tenant,
        roles: rolesWithPerms,
        allPermissions
    };
};

export const actions: Actions = {
    create: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const name = formData.get('name') as string;
        const permissionCodes = formData.getAll('permissions') as string[];

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        const newRole = await rbac.createTenantRole(tenant.id, name, locals.user.id);
        await rbac.setRolePermissions(newRole.id, permissionCodes, tenant.id, locals.user.id);

        return { success: true, message: 'Role created successfully' };
    },

    update: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const roleId = formData.get('roleId') as string;
        const name = formData.get('name') as string;
        const permissionCodes = formData.getAll('permissions') as string[];

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        await rbac.updateRole(roleId, name);
        await rbac.setRolePermissions(roleId, permissionCodes, tenant.id, locals.user.id);

        return { success: true, message: 'Role updated successfully' };
    },

    delete: async ({ request, params, locals }) => {
        if (!locals.user?.permissions.includes('users:manage')) throw error(403, 'Forbidden');

        const formData = await request.formData();
        const roleId = formData.get('roleId') as string;

        const [tenant] = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, params.tenant))
            .limit(1);

        if (!tenant) throw error(404, 'Tenant not found');

        const result = await rbac.deleteRole(roleId, tenant.id, locals.user.id);
        if (!result.success) {
            return { success: false, message: result.message };
        }

        return { success: true, message: 'Role deleted successfully' };
    }
};
