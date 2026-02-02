import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad, Actions } from './$types';
import * as auth from '$lib/server/auth';

export const load: LayoutServerLoad = async (event) => {
    // Check if user is authenticated
    if (!event.locals.user) {
        throw redirect(302, '/admin/login');
    }

    return {
        user: event.locals.user
    };
};

export const actions: Actions = {
    logout: async (event) => {
        if (event.locals.session) {
            await auth.invalidateSession(event.locals.session.id);
            auth.deleteSessionTokenCookie(event);
        }
        throw redirect(302, '/admin/login');
    }
};
