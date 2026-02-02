import { fail, redirect } from '@sveltejs/kit';
import { verify } from '@node-rs/argon2';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import * as auth from '$lib/server/auth';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';

export const load: PageServerLoad = async (event) => {
    // Redirect if already logged in
    if (event.locals.user) {
        throw redirect(302, '/admin');
    }
    return {};
};

export const actions: Actions = {
    default: async (event) => {
        const formData = await event.request.formData();
        const email = formData.get('email');
        const password = formData.get('password');

        if (!email || typeof email !== 'string') {
            return fail(400, { message: 'Email is required' });
        }

        if (!password || typeof password !== 'string') {
            return fail(400, { message: 'Password is required' });
        }

        // Find user by email
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email.toLowerCase()));

        if (!user) {
            return fail(400, { message: 'Invalid email or password' });
        }

        // Verify password
        const validPassword = await verify(user.passwordHash, password, {
            memoryCost: 19456,
            timeCost: 2,
            outputLen: 32,
            parallelism: 1
        });

        if (!validPassword) {
            return fail(400, { message: 'Invalid email or password' });
        }

        // Create session
        const sessionToken = auth.generateSessionToken();
        const session = await auth.createSession(sessionToken, user.id);
        auth.setSessionTokenCookie(event, sessionToken, session.expiresAt);

        throw redirect(302, '/admin');
    }
};
