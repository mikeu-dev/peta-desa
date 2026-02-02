import { db } from '$lib/server/db';
import { users, userRoles, tenants } from '$lib/server/db/schema';
import { error, redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { eq } from 'drizzle-orm';
import { validateInvitation, acceptInvitation } from '$lib/server/services/invitations';

export const load: PageServerLoad = async ({ params, locals }) => {
    const invitation = await validateInvitation(params.token);

    if (!invitation) {
        throw error(404, 'Undangan tidak valid atau sudah kedaluwarsa');
    }

    const [tenant] = await db
        .select()
        .from(tenants)
        .where(eq(tenants.id, invitation.tenantId))
        .limit(1);

    return {
        invitation: {
            email: invitation.email,
            tenantName: tenant?.name || 'Organisasi'
        },
        token: params.token,
        user: locals.user
    };

};

export const actions: Actions = {
    accept: async ({ params, locals }) => {
        if (!locals.user) {
            throw redirect(302, `/login?redirectTo=/invite/${params.token}`);
        }

        const invitation = await validateInvitation(params.token);
        if (!invitation) {
            return fail(400, { message: 'Undangan tidak valid' });
        }

        // Check if user email matches invitation email
        if (locals.user.email !== invitation.email) {
            return fail(400, { message: 'Email Anda tidak sesuai dengan undangan ini' });
        }

        try {
            // 1. Assign user to tenant
            await db
                .update(users)
                .set({ tenantId: invitation.tenantId })
                .where(eq(users.id, locals.user.id));

            // 2. Assign role
            await db.insert(userRoles).values({
                userId: locals.user.id,
                roleId: invitation.roleId
            });


            // 3. Mark invitation as accepted
            await acceptInvitation(invitation.id);

            const [tenant] = await db
                .select()
                .from(tenants)
                .where(eq(tenants.id, invitation.tenantId))
                .limit(1);

            return redirect(302, `/${tenant?.slug || ''}`);
        } catch (err) {
            console.error('Accept Invitation Error:', err);
            return fail(500, { message: 'Gagal menerima undangan' });
        }
    }
};
