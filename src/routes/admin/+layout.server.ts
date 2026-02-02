import { redirect, error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
    // Check if user is authenticated
    if (!event.locals.user) {
        throw redirect(302, '/login');
    }

    // Security Check: Only allow System Admins (tenantId is null)
    if (event.locals.user.tenantId) {
        // If user has a tenantId, they are a tenant user, not a system admin.
        // Redirect them to their tenant dashboard or 403.
        // Assuming implicit tenant slug lookup might be needed, but usually we redirect to a known user root or show error.
        // For now, let's redirect to home or show 403 error.
        throw error(403, 'Unauthorized: Access restricted to System Administrators');
    }

    return {
        user: event.locals.user
    };
};
