import { z } from 'zod';
import { db } from '$lib/server/db';
import { tenants, users, subscriptionPlans, tenantSubscriptions, tenantUsage } from '$lib/server/db/schema';
import { hash } from '@node-rs/argon2';
import { eq } from 'drizzle-orm';
import { initializeTenantWorkspace } from '$lib/server/geoserver/service';
import {
    initializePermissions,
    setupTenantDefaultRoles,
    getTenantRoles,
    setUserRoles
} from './rbac';

export const registrationSchema = z.object({
    tenantName: z.string().min(3, 'Nama tenant minimal 3 karakter'),
    tenantSlug: z
        .string()
        .min(3, 'Slug minimal 3 karakter')
        .regex(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan dash'),
    adminName: z.string().min(2, 'Nama admin minimal 2 karakter'),
    adminEmail: z.string().email('Email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirmPassword: z.string()
}).refine((data: { password: string; confirmPassword: string }) => data.password === data.confirmPassword, {
    message: 'Password tidak cocok',
    path: ['confirmPassword']
});

export type RegistrationInput = z.infer<typeof registrationSchema>;

export interface OnboardingResult {
    success: boolean;
    tenantId?: string;
    userId?: string;
    error?: string;
}

/**
 * Get the default (Free) subscription plan
 */
async function getDefaultPlan() {
    const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.name, 'Free'))
        .limit(1);

    return plan;
}

/**
 * Create default subscription plans if they don't exist
 */
export async function ensureDefaultPlans() {
    const existingPlans = await db.select().from(subscriptionPlans);
    if (existingPlans.length > 0) return;

    const plans = [
        {
            name: 'Free',
            maxUsers: 2,
            maxDesa: 1,
            maxLayers: 5,
            maxFeatures: 1000,
            maxStorageMb: 100,
            allowPublicMap: false,
            features: { basic: true }
        },
        {
            name: 'Pro',
            maxUsers: 10,
            maxDesa: 5,
            maxLayers: 25,
            maxFeatures: 10000,
            maxStorageMb: 1000,
            allowPublicMap: true,
            features: { basic: true, import: true, export: true, styling: true }
        },
        {
            name: 'Enterprise',
            maxUsers: 100,
            maxDesa: 50,
            maxLayers: 100,
            maxFeatures: 100000,
            maxStorageMb: 10000,
            allowPublicMap: true,
            features: { basic: true, import: true, export: true, styling: true, api: true, webhooks: true }
        }
    ];

    for (const plan of plans) {
        await db.insert(subscriptionPlans).values(plan).onConflictDoNothing();
    }
}

/**
 * Register a new tenant with admin user
 */
export async function registerTenant(input: RegistrationInput): Promise<OnboardingResult> {
    try {
        // 1. Check if slug is already taken
        const existingTenant = await db
            .select()
            .from(tenants)
            .where(eq(tenants.slug, input.tenantSlug))
            .limit(1);

        if (existingTenant.length > 0) {
            return { success: false, error: 'Slug sudah digunakan' };
        }

        // 2. Check if email is already registered
        const existingUser = await db
            .select()
            .from(users)
            .where(eq(users.email, input.adminEmail))
            .limit(1);

        if (existingUser.length > 0) {
            return { success: false, error: 'Email sudah terdaftar' };
        }

        // 3. Ensure default plans exist
        await ensureDefaultPlans();

        // 4. Get default (Free) plan
        const defaultPlan = await getDefaultPlan();
        if (!defaultPlan) {
            return { success: false, error: 'Subscription plan tidak ditemukan' };
        }

        // 5. Create tenant
        const [tenant] = await db
            .insert(tenants)
            .values({
                name: input.tenantName,
                slug: input.tenantSlug,
                status: 'active'
            })
            .returning();

        // 6. Create tenant subscription (Free trial)
        const startDate = new Date().toISOString().split('T')[0];
        const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 30 days trial

        await db.insert(tenantSubscriptions).values({
            tenantId: tenant.id,
            planId: defaultPlan.id,
            startDate,
            endDate,
            status: 'active'
        });

        // 7. Initialize tenant usage
        await db.insert(tenantUsage).values({
            tenantId: tenant.id,
            usedStorageMb: 0,
            totalLayers: 0,
            totalFeatures: 0
        });

        // 8. Hash password and create admin user
        const passwordHash = await hash(input.password, {
            memoryCost: 19456,
            timeCost: 2,
            outputLen: 32,
            parallelism: 1
        });

        const [user] = await db
            .insert(users)
            .values({
                tenantId: tenant.id,
                name: input.adminName,
                email: input.adminEmail,
                passwordHash,
                status: 'active'
            })
            .returning();

        // 9. Initialize RBAC
        await initializePermissions();
        await setupTenantDefaultRoles(tenant.id);

        // Get the Administrator role
        const tenantRoles = await getTenantRoles(tenant.id);
        const adminRole = tenantRoles.find((r) => r.name === 'Administrator');
        if (adminRole) {
            await setUserRoles(user.id, [adminRole.id], tenant.id);
        }

        // 10. Initialize GeoServer workspace for tenant
        try {
            await initializeTenantWorkspace(tenant.id);
        } catch (geoError) {
            // Log but don't fail - GeoServer might not be running
            console.error('Failed to initialize GeoServer workspace:', geoError);
        }

        return {
            success: true,
            tenantId: tenant.id,
            userId: user.id
        };
    } catch (error) {
        console.error('Registration error:', error);
        return {
            success: false,
            error: 'Terjadi kesalahan saat registrasi'
        };
    }
}
