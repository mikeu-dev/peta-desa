import { db } from '$lib/server/db';
import { tenantInvitations, roles, users, userRoles } from '$lib/server/db/schema';
import { eq, and, gt, sql } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';

/**
 * Generate a secure random token
 */
function generateToken(): string {
    return randomBytes(20).toString('hex');
}


/**
 * Create a new invitation
 */
export async function createInvitation(
    tenantId: string,
    email: string,
    roleId: string,
    createdBy: string
): Promise<string> {
    const token = generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Valid for 7 days

    await db.insert(tenantInvitations).values({
        tenantId,
        email,
        roleId,
        token,
        expiresAt,
        createdBy
    });

    return token;
}

/**
 * Get invitation by token
 */
export async function getInvitationByToken(token: string) {
    const [invitation] = await db
        .select()
        .from(tenantInvitations)
        .where(
            and(
                eq(tenantInvitations.token, token),
                gt(tenantInvitations.expiresAt, new Date()),
                eq(sql`accepted_at IS NULL`, true) // Accepted status check
            )
        )
        .limit(1);

    return invitation;
}

/**
 * Invitation Service
 */

export async function validateInvitation(token: string) {
    const [invitation] = await db
        .select()
        .from(tenantInvitations)
        .where(
            and(
                eq(tenantInvitations.token, token),
                gt(tenantInvitations.expiresAt, new Date()),
            )
        )
        .limit(1);

    if (!invitation || invitation.acceptedAt) return null;
    return invitation;
}

/**
 * Accept an invitation
 */
export async function acceptInvitation(invitationId: string) {
    await db
        .update(tenantInvitations)
        .set({
            acceptedAt: new Date()
        })
        .where(eq(tenantInvitations.id, invitationId));
}

/**
 * Get pending invitations for a tenant
 */
export async function getTenantInvitations(tenantId: string) {
    return await db
        .select()
        .from(tenantInvitations)
        .where(and(
            eq(tenantInvitations.tenantId, tenantId),
            eq(sql`accepted_at IS NULL`, true)
        ));
}
