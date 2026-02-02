import { db } from '$lib/server/db';
import { auditLogs } from '$lib/server/db/schema';

export interface AuditLogOptions {
    tenantId: string;
    userId?: string;
    action: string;
    entity: string;
    entityId?: string;
    metadata?: any;
    ipAddress?: string;
}

/**
 * Record a new audit log entry
 */
export async function logAction(options: AuditLogOptions) {
    try {
        await db.insert(auditLogs).values({
            tenantId: options.tenantId,
            userId: options.userId,
            action: options.action,
            entity: options.entity,
            entityId: options.entityId,
            metadata: options.metadata || {},
            ipAddress: options.ipAddress
        });
    } catch (error) {
        console.error('Failed to save audit log:', error);
        // Don't throw to prevent breaking the main operation
    }
}

/**
 * Common Audit Logging Utilities
 */
export const AuditAction = {
    CREATE: 'CREATE',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    IMPORT: 'IMPORT',
    EXPORT: 'EXPORT',
    LOGIN: 'LOGIN',
    PUBLISH: 'PUBLISH',
    UNPUBLISH: 'UNPUBLISH',
    STYLE_UPDATE: 'STYLE_UPDATE'
};

export const AuditEntity = {
    TENANT: 'TENANT',
    USER: 'USER',
    LAYER: 'LAYER',
    FEATURE: 'FEATURE',
    ROLE: 'ROLE',
    SUBSCRIPTION: 'SUBSCRIPTION',
    SETTING: 'SETTING'
};
