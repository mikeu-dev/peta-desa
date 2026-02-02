/**
 * Billing Service
 * Manage subscriptions and invoices
 */

import { db } from '$lib/server/db';
import {
    tenantSubscriptions,
    subscriptionPlans,
    tenants
} from '$lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';

export interface PlanDetails {
    id: string;
    name: string;
    maxUsers: number;
    maxDesa: number;
    maxLayers: number;
    maxFeatures: number;
    maxStorageMb: number;
    allowPublicMap: boolean;
    features: Record<string, boolean>;
    price?: number;
}

export interface SubscriptionDetails {
    id: string;
    planId: string;
    planName: string;
    status: string;
    startDate: string;
    endDate: string | null;
    daysRemaining: number | null;
    isExpired: boolean;
    isTrial: boolean;
}

/**
 * Get all available subscription plans
 */
export async function getAllPlans(): Promise<PlanDetails[]> {
    const plans = await db
        .select()
        .from(subscriptionPlans)
        .orderBy(subscriptionPlans.maxUsers);

    return plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        maxUsers: plan.maxUsers,
        maxDesa: plan.maxDesa,
        maxLayers: plan.maxLayers,
        maxFeatures: Number(plan.maxFeatures),
        maxStorageMb: plan.maxStorageMb,
        allowPublicMap: plan.allowPublicMap,
        features: plan.features as Record<string, boolean>
    }));
}

/**
 * Get tenant's current subscription
 */
export async function getTenantSubscription(tenantId: string): Promise<SubscriptionDetails | null> {
    const [result] = await db
        .select({
            subscription: tenantSubscriptions,
            plan: subscriptionPlans
        })
        .from(tenantSubscriptions)
        .innerJoin(subscriptionPlans, eq(tenantSubscriptions.planId, subscriptionPlans.id))
        .where(eq(tenantSubscriptions.tenantId, tenantId))
        .orderBy(desc(tenantSubscriptions.startDate))
        .limit(1);

    if (!result) return null;

    const { subscription, plan } = result;
    const now = new Date();
    const endDate = subscription.endDate ? new Date(subscription.endDate) : null;
    const isExpired = endDate ? now > endDate : false;
    const daysRemaining = endDate
        ? Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
        : null;

    return {
        id: subscription.id,
        planId: plan.id,
        planName: plan.name,
        status: subscription.status,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        daysRemaining,
        isExpired,
        isTrial: plan.name === 'Free' && daysRemaining !== null && daysRemaining <= 30
    };
}

/**
 * Upgrade tenant subscription to a new plan
 */
export async function upgradePlan(tenantId: string, newPlanId: string): Promise<{ success: boolean; message?: string }> {
    // Verify plan exists
    const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, newPlanId));

    if (!plan) {
        return { success: false, message: 'Plan not found' };
    }

    // Get current subscription
    const current = await getTenantSubscription(tenantId);
    if (!current) {
        return { success: false, message: 'No active subscription found' };
    }

    // Update subscription
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 1 year

    await db
        .update(tenantSubscriptions)
        .set({
            planId: newPlanId,
            startDate,
            endDate,
            status: 'active'
        })
        .where(eq(tenantSubscriptions.id, current.id));

    return { success: true };
}

/**
 * Cancel tenant subscription (downgrade to free)
 */
export async function cancelSubscription(tenantId: string): Promise<{ success: boolean; message?: string }> {
    // Get free plan
    const [freePlan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.name, 'Free'))
        .limit(1);

    if (!freePlan) {
        return { success: false, message: 'Free plan not found' };
    }

    const current = await getTenantSubscription(tenantId);
    if (!current) {
        return { success: false, message: 'No active subscription found' };
    }

    // Downgrade to free
    await db
        .update(tenantSubscriptions)
        .set({
            planId: freePlan.id,
            status: 'cancelled',
            endDate: new Date().toISOString().split('T')[0]
        })
        .where(eq(tenantSubscriptions.id, current.id));

    return { success: true };
}
