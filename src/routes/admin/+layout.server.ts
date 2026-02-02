import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
    // Check if user is authenticated
    if (!event.locals.user) {
        throw redirect(302, '/login');
    }

    return {
        user: event.locals.user
    };
};
