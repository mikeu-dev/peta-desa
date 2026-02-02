/**
 * Usage Service
 * Track and manage tenant resource usage
 */

import { db } from '$lib/server/db';
import {
    tenantUsage,
    tenantSubscriptions,
    subscriptionPlans,
    mapLayers,
    mapFeatures
} from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';

export interface UsageStats {
    usedStorageMb: number;
    totalLayers: number;
    totalFeatures: number;
    limits: {
        maxStorageMb: number;
        maxLayers: number;
        maxFeatures: number;
        maxUsers: number;
    };
    percentages: {
        storage: number;
        layers: number;
        features: number;
    };
}

/**
 * Get current usage stats for a tenant
 */
export async function getTenantUsage(tenantId: string): Promise<UsageStats | null> {
    // Get current usage
    const [usage] = await db
        .select()
        .from(tenantUsage)
        .where(eq(tenantUsage.tenantId, tenantId));

    // Get subscription limits
    const [subscription] = await db
        .select({
            maxStorageMb: subscriptionPlans.maxStorageMb,
            maxLayers: subscriptionPlans.maxLayers,
            maxFeatures: subscriptionPlans.maxFeatures,
            maxUsers: subscriptionPlans.maxUsers
        })
        .from(tenantSubscriptions)
        .innerJoin(subscriptionPlans, eq(tenantSubscriptions.planId, subscriptionPlans.id))
        .where(eq(tenantSubscriptions.tenantId, tenantId))
        .limit(1);

    if (!usage || !subscription) {
        return null;
    }

    return {
        usedStorageMb: usage.usedStorageMb,
        totalLayers: usage.totalLayers,
        totalFeatures: Number(usage.totalFeatures),
        limits: {
            maxStorageMb: subscription.maxStorageMb,
            maxLayers: subscription.maxLayers,
            maxFeatures: Number(subscription.maxFeatures),
            maxUsers: subscription.maxUsers
        },
        percentages: {
            storage: Math.min((usage.usedStorageMb / subscription.maxStorageMb) * 100, 100),
            layers: Math.min((usage.totalLayers / subscription.maxLayers) * 100, 100),
            features: Math.min((Number(usage.totalFeatures) / Number(subscription.maxFeatures)) * 100, 100)
        }
    };
}

/**
 * Recalculate and update tenant usage
 */
export async function updateTenantUsage(tenantId: string): Promise<void> {
    // Count layers
    const [layersResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(mapLayers)
        .where(eq(mapLayers.tenantId, tenantId));

    // Count features (through layers)
    const [featuresResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(mapFeatures)
        .innerJoin(mapLayers, eq(mapFeatures.layerId, mapLayers.id))
        .where(eq(mapLayers.tenantId, tenantId));

    // Update usage record
    await db
        .update(tenantUsage)
        .set({
            totalLayers: layersResult?.count || 0,
            totalFeatures: featuresResult?.count || 0,
            updatedAt: new Date()
        })
        .where(eq(tenantUsage.tenantId, tenantId));
}

/**
 * Check if tenant can create more layers
 */
export async function canCreateLayer(tenantId: string): Promise<{ allowed: boolean; message?: string }> {
    const usage = await getTenantUsage(tenantId);
    if (!usage) {
        return { allowed: false, message: 'Usage data not found' };
    }

    if (usage.totalLayers >= usage.limits.maxLayers) {
        return {
            allowed: false,
            message: `Layer limit reached (${usage.limits.maxLayers}). Upgrade your plan to create more layers.`
        };
    }

    return { allowed: true };
}

/**
 * Check if tenant can add more features
 */
export async function canAddFeatures(tenantId: string, count: number = 1): Promise<{ allowed: boolean; message?: string }> {
    const usage = await getTenantUsage(tenantId);
    if (!usage) {
        return { allowed: false, message: 'Usage data not found' };
    }

    if (usage.totalFeatures + count > usage.limits.maxFeatures) {
        return {
            allowed: false,
            message: `Feature limit would be exceeded. Current: ${usage.totalFeatures}, Limit: ${usage.limits.maxFeatures}`
        };
    }

    return { allowed: true };
}

/**
 * Add storage usage
 */
export async function addStorageUsage(tenantId: string, sizeMb: number): Promise<{ allowed: boolean; message?: string }> {
    const usage = await getTenantUsage(tenantId);
    if (!usage) {
        return { allowed: false, message: 'Usage data not found' };
    }

    if (usage.usedStorageMb + sizeMb > usage.limits.maxStorageMb) {
        return {
            allowed: false,
            message: `Storage limit would be exceeded. Current: ${usage.usedStorageMb}MB, Limit: ${usage.limits.maxStorageMb}MB`
        };
    }

    await db
        .update(tenantUsage)
        .set({
            usedStorageMb: usage.usedStorageMb + sizeMb,
            updatedAt: new Date()
        })
        .where(eq(tenantUsage.tenantId, tenantId));

    return { allowed: true };
}
