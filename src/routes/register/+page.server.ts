import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { registrationSchema, registerTenant } from '$lib/server/services/onboarding';
import { createSession, generateSessionToken, setSessionTokenCookie } from '$lib/server/auth';

export const load: PageServerLoad = async (event) => {
    // If user is already logged in, redirect to admin
    if (event.locals.user) {
        throw redirect(302, '/admin');
    }
    return {};
};

export const actions: Actions = {
    default: async (event) => {
        const formData = await event.request.formData();

        const data = {
            tenantName: formData.get('tenantName') as string,
            tenantSlug: formData.get('tenantSlug') as string,
            adminName: formData.get('adminName') as string,
            adminEmail: formData.get('adminEmail') as string,
            password: formData.get('password') as string,
            confirmPassword: formData.get('confirmPassword') as string
        };

        // Validate input
        const validation = registrationSchema.safeParse(data);
        if (!validation.success) {
            const errors = validation.error.flatten().fieldErrors;
            return fail(400, {
                data: { ...data, password: '', confirmPassword: '' },
                errors
            });
        }

        // Register tenant
        const result = await registerTenant(validation.data);

        if (!result.success) {
            return fail(400, {
                data: { ...data, password: '', confirmPassword: '' },
                message: result.error
            });
        }

        // Create session and log user in
        const token = generateSessionToken();
        const session = await createSession(token, result.userId!);
        setSessionTokenCookie(event, token, session.expiresAt);

        // Redirect to admin dashboard
        throw redirect(302, '/admin');
    }
};
