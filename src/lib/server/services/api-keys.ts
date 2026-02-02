import { db } from '$lib/server/db';
import { apiKeys } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { randomBytes, createHash } from 'crypto';

export interface GeneratedApiKey {
    key: string; // The raw key (show to user once)
    prefix: string;
    hash: string;
}

/**
 * Generate a new API key with pd_live_ prefix
 */
export function generateApiKey(): GeneratedApiKey {
    const randomPart = randomBytes(24).toString('hex');
    const key = 'pd_live_' + randomPart;
    const prefix = key.substring(0, 10);
    const hash = createHash('sha256').update(key).digest('hex');

    return { key, prefix, hash };
}

/**
 * Create a new API key for a tenant
 */
export async function createApiKey(tenantId: string, name: string, expiresAt?: Date) {
    const { key, prefix, hash } = generateApiKey();

    const [newKey] = await db
        .insert(apiKeys)
        .values({
            tenantId,
            name,
            keyHash: hash,
            prefix,
            expiresAt
        })
        .returning();

    return {
        ...newKey,
        rawKey: key // Only returned on creation
    };
}

/**
 * List API keys for a tenant
 */
export async function listApiKeys(tenantId: string) {
    return db
        .select()
        .from(apiKeys)
        .where(eq(apiKeys.tenantId, tenantId))
        .orderBy(apiKeys.createdAt);
}

/**
 * Delete an API key
 */
export async function deleteApiKey(id: string, tenantId: string) {
    return db
        .delete(apiKeys)
        .where(and(eq(apiKeys.id, id), eq(apiKeys.tenantId, tenantId)));
}

/**
 * Validate an API key and update last_used_at
 */
export async function validateApiKey(key: string) {
    const hash = createHash('sha256').update(key).digest('hex');

    const [foundKey] = await db
        .select()
        .from(apiKeys)
        .where(eq(apiKeys.keyHash, hash))
        .limit(1);

    if (!foundKey) return null;

    // Check expiry
    if (foundKey.expiresAt && foundKey.expiresAt < new Date()) {
        return null;
    }

    // Update last used
    await db
        .update(apiKeys)
        .set({ lastUsedAt: new Date() })
        .where(eq(apiKeys.id, foundKey.id));

    return foundKey;
}
