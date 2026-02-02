import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { tenants } from '$lib/server/db/schema';

export const load: PageServerLoad = async () => {
    return {};
};

export const actions: Actions = {
    default: async ({ request }) => {
        const formData = await request.formData();
        const name = formData.get('name')?.toString();
        const slug = formData.get('slug')?.toString();
        const domain = formData.get('domain')?.toString() || null;
        const status = formData.get('status')?.toString() || 'active';

        if (!name || !slug) {
            return fail(400, {
                message: 'Name and slug are required',
                data: { name, slug, domain }
            });
        }

        // Validate slug format
        if (!/^[a-z0-9-]+$/.test(slug)) {
            return fail(400, {
                message: 'Slug must contain only lowercase letters, numbers, and hyphens',
                data: { name, slug, domain }
            });
        }

        try {
            await db.insert(tenants).values({
                name,
                slug,
                domain,
                status
            });
        } catch (error: any) {
            if (error.code === '23505') {
                return fail(400, {
                    message: 'A tenant with this slug already exists',
                    data: { name, slug, domain }
                });
            }
            return fail(500, {
                message: 'Failed to create tenant',
                data: { name, slug, domain }
            });
        }

        throw redirect(302, '/admin/tenants');
    }
};
