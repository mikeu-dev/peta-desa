import { db } from '$lib/server/db';
import { webhooks, webhookLogs } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { createHmac } from 'crypto';

export enum WebhookEvent {
    LAYER_CREATED = 'layer.created',
    LAYER_UPDATED = 'layer.updated',
    LAYER_DELETED = 'layer.deleted',
    FEATURE_CREATED = 'feature.created',
    FEATURE_UPDATED = 'feature.updated',
    FEATURE_DELETED = 'feature.deleted'
}

/**
 * Dispatch a webhook event to all active subscribers for a tenant
 */
export async function dispatchWebhook(tenantId: string, event: WebhookEvent, payload: any) {
    // Find active webhooks for this tenant and event
    const activeWebhooks = await db
        .select()
        .from(webhooks)
        .where(and(
            eq(webhooks.tenantId, tenantId),
            eq(webhooks.isActive, true)
        ));

    const results = await Promise.all(
        activeWebhooks
            .filter(wh => wh.events.includes(event) || wh.events.includes('*'))
            .map(async (wh) => {
                const startTime = Date.now();
                const body = JSON.stringify({
                    id: crypto.randomUUID(),
                    event,
                    timestamp: new Date().toISOString(),
                    tenantId,
                    payload
                });

                // Generate signature
                const signature = createHmac('sha256', wh.secret)
                    .update(body)
                    .digest('hex');

                try {
                    const response = await fetch(wh.url, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-PetaDesa-Signature': signature,
                            'X-PetaDesa-Event': event
                        },
                        body,
                        signal: AbortSignal.timeout(10000) // 10s timeout
                    });

                    const responseBody = await response.text();
                    const durationMs = Date.now() - startTime;

                    // Log success/failure
                    await db.insert(webhookLogs).values({
                        webhookId: wh.id,
                        event,
                        payload,
                        responseStatus: response.status,
                        responseBody: responseBody.substring(0, 500), // Truncate
                        durationMs
                    });

                    return { success: response.ok, status: response.status };
                } catch (err: any) {
                    const durationMs = Date.now() - startTime;
                    console.error('Webhook delivery failed to ' + wh.url + ':', err);

                    await db.insert(webhookLogs).values({
                        webhookId: wh.id,
                        event,
                        payload,
                        error: err.message || 'Unknown error',
                        durationMs
                    });

                    return { success: false, error: err.message };
                }
            })
    );

    return results;
}

/**
 * CRUD for Webhooks
 */
export async function listWebhooks(tenantId: string) {
    return db.select().from(webhooks).where(eq(webhooks.tenantId, tenantId));
}

export async function createWebhook(tenantId: string, url: string, events: string[]) {
    const secret = 'whsec_' + crypto.randomUUID().replace(/-/g, '');
    return db.insert(webhooks).values({
        tenantId,
        url,
        events,
        secret,
        isActive: true
    }).returning();
}

export async function deleteWebhook(id: string, tenantId: string) {
    return db.delete(webhooks).where(and(eq(webhooks.id, id), eq(webhooks.tenantId, tenantId)));
}
