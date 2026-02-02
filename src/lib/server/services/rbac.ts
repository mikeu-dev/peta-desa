/**
 * RBAC Service
 * Manage roles and permissions for tenants
 */

import { db } from '$lib/server/db';
import {
    roles,
    permissions,
    rolePermissions,
    userRoles,
    users
} from '$lib/server/db/schema';
import { eq, and, sql, inArray } from 'drizzle-orm';
import { logAction, AuditAction, AuditEntity } from './audit';

export interface Role {
    id: string;
    name: string;
    isSystem: boolean;
    tenantId: string | null;
}

export interface Permission {
    id: string;
    code: string;
    description: string | null;
}

/**
 * Initialize default permissions for the system
 */
export async function initializePermissions(): Promise<void> {
    const defaultPermissions = [
        { code: 'dashboard:view', description: 'View tenant dashboard' },
        { code: 'layers:manage', description: 'Create, edit, and delete layers' },
        { code: 'layers:view', description: 'View layers and features' },
        { code: 'users:manage', description: 'Manage tenant users and roles' },
        { code: 'settings:manage', description: 'Manage tenant settings' },
        { code: 'billing:manage', description: 'Manage subscription and billing' },
        { code: 'gis:import', description: 'Import GIS data (GeoJSON, etc.)' },
        { code: 'gis:export', description: 'Export GIS data' }
    ];

    for (const perm of defaultPermissions) {
        // Insert or ignore if exists
        await db.insert(permissions).values(perm).onConflictDoNothing();
    }
}

/**
 * Get all permissions for a user across all their roles
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
    const result = await db
        .select({
            code: permissions.code
        })
        .from(userRoles)
        .innerJoin(roles, eq(userRoles.roleId, roles.id))
        .innerJoin(rolePermissions, eq(roles.id, rolePermissions.roleId))
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(userRoles.userId, userId));

    return result.map((p) => p.code);
}

/**
 * Get all roles for a tenant
 */
export async function getTenantRoles(tenantId: string): Promise<Role[]> {
    return await db
        .select()
        .from(roles)
        .where(and(eq(roles.tenantId, tenantId), eq(roles.isSystem, false)));
}

/**
 * Create a new role for a tenant
 */
export async function createTenantRole(tenantId: string, name: string, userId?: string): Promise<Role> {
    const [newRole] = await db
        .insert(roles)
        .values({
            tenantId,
            name,
            isSystem: false
        })
        .returning();

    // Audit log
    await logAction({
        tenantId,
        userId,
        action: AuditAction.CREATE,
        entity: AuditEntity.ROLE,
        entityId: newRole.id,
        metadata: { name }
    });

    return newRole;
}

/**
 * Assign permissions to a role
 */
export async function setRolePermissions(roleId: string, permissionCodes: string[], tenantId: string, userId?: string): Promise<void> {
    // Get permission IDs
    const perms = await db
        .select({ id: permissions.id })
        .from(permissions)
        .where(inArray(permissions.code, permissionCodes));

    const permIds = perms.map((p) => p.id);

    // Clear existing
    await db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));

    // Insert new
    if (permIds.length > 0) {
        await db.insert(rolePermissions).values(
            permIds.map((pid) => ({
                roleId,
                permissionId: pid
            }))
        );
    }

    // Audit log
    await logAction({
        tenantId,
        userId,
        action: AuditAction.UPDATE,
        entity: AuditEntity.ROLE,
        entityId: roleId,
        metadata: { permissions: permissionCodes }
    });
}

/**
 * Assign roles to a user
 */
export async function setUserRoles(userId: string, roleIds: string[], tenantId: string, adminUserId?: string): Promise<void> {
    // Clear existing
    await db.delete(userRoles).where(eq(userRoles.userId, userId));

    // Insert new
    if (roleIds.length > 0) {
        await db.insert(userRoles).values(
            roleIds.map((rid) => ({
                userId,
                roleId: rid
            }))
        );
    }

    // Audit log
    await logAction({
        tenantId,
        userId: adminUserId,
        action: AuditAction.UPDATE,
        entity: AuditEntity.USER,
        entityId: userId,
        metadata: { assignedRoleIds: roleIds }
    });
}

/**
 * Setup default roles for a new tenant
 */
export async function setupTenantDefaultRoles(tenantId: string): Promise<void> {
    // 1. Admin Role
    const adminRole = await createTenantRole(tenantId, 'Administrator');
    const allPerms = [
        'dashboard:view',
        'layers:manage',
        'layers:view',
        'users:manage',
        'settings:manage',
        'billing:manage',
        'gis:import',
        'gis:export'
    ];
    await setRolePermissions(adminRole.id, allPerms, tenantId);

    // 2. Editor Role
    const editorRole = await createTenantRole(tenantId, 'Editor');
    const editorPerms = [
        'dashboard:view',
        'layers:manage',
        'layers:view',
        'gis:import'
    ];
    await setRolePermissions(editorRole.id, editorPerms, tenantId);

    // 3. Viewer Role
    const viewerRole = await createTenantRole(tenantId, 'Viewer');
    const viewerPerms = [
        'dashboard:view',
        'layers:view'
    ];
    await setRolePermissions(viewerRole.id, viewerPerms, tenantId);
}

/**
 * Get all available permissions in the system
 */
export async function getPermissions(): Promise<Permission[]> {
    return await db.select().from(permissions).orderBy(permissions.code);
}

/**
 * Update an existing role
 */
export async function updateRole(roleId: string, name: string): Promise<void> {
    await db
        .update(roles)
        .set({ name })
        .where(eq(roles.id, roleId));
}

/**
 * Delete a role (if not isSystem)
 */
export async function deleteRole(roleId: string, tenantId: string, userId?: string): Promise<{ success: boolean; message?: string }> {
    const [role] = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);

    if (!role) return { success: false, message: 'Role not found' };
    if (role.isSystem) return { success: false, message: 'Cannot delete system roles' };

    // 1. Delete user role assignments
    await db.delete(userRoles).where(eq(userRoles.roleId, roleId));

    // 2. Delete role permissions
    await db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));

    // 3. Delete role
    await db.delete(roles).where(eq(roles.id, roleId));

    // Audit log
    await logAction({
        tenantId,
        userId,
        action: AuditAction.DELETE,
        entity: AuditEntity.ROLE,
        entityId: roleId,
        metadata: { name: role.name }
    });

    return { success: true };
}

/**
 * Get a single role by ID with its permissions
 */
export async function getRoleWithPermissions(roleId: string) {
    const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, roleId))
        .limit(1);

    if (!role) return null;

    const permsResult = await db
        .select({
            code: permissions.code
        })
        .from(rolePermissions)
        .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(rolePermissions.roleId, roleId));

    return {
        ...role,
        permissions: permsResult.map((p) => p.code)
    };
}
