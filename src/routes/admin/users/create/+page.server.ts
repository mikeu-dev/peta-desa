import { fail, redirect } from '@sveltejs/kit';
import { hash } from '@node-rs/argon2';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users, tenants } from '$lib/server/db/schema';

export const load: PageServerLoad = async () => {
    const allTenants = await db.select({ id: tenants.id, name: tenants.name }).from(tenants);

    return {
        tenants: allTenants
    };
};

export const actions: Actions = {
    default: async ({ request }) => {
        const formData = await request.formData();
        const name = formData.get('name')?.toString();
        const email = formData.get('email')?.toString()?.toLowerCase();
        const password = formData.get('password')?.toString();
        const confirmPassword = formData.get('confirmPassword')?.toString();
        const tenantId = formData.get('tenantId')?.toString() || null;
        const status = formData.get('status')?.toString() || 'active';

        if (!name || !email || !password) {
            return fail(400, {
                message: 'Name, email, and password are required',
                data: { name, email }
            });
        }

        if (password !== confirmPassword) {
            return fail(400, {
                message: 'Passwords do not match',
                data: { name, email }
            });
        }

        if (password.length < 6) {
            return fail(400, {
                message: 'Password must be at least 6 characters',
                data: { name, email }
            });
        }

        // Hash password
        const passwordHash = await hash(password, {
            memoryCost: 19456,
            timeCost: 2,
            outputLen: 32,
            parallelism: 1
        });

        try {
            await db.insert(users).values({
                name,
                email,
                passwordHash,
                tenantId,
                status
            });
        } catch (error: any) {
            if (error.code === '23505') {
                return fail(400, {
                    message: 'A user with this email already exists',
                    data: { name, email }
                });
            }
            return fail(500, {
                message: 'Failed to create user',
                data: { name, email }
            });
        }

        throw redirect(302, '/admin/users');
    }
};
