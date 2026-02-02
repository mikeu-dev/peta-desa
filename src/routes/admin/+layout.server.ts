import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
    // Check if user is authenticated
    // Skip auth check for login page
    if (event.url.pathname === '/admin/login') {
        return { user: event.locals.user };
    }

    if (!event.locals.user) {
        throw redirect(302, '/admin/login');
    }

    return {
        user: event.locals.user
    };
};
