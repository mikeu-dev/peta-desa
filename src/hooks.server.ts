import { sequence } from '@sveltejs/kit/hooks';
import * as auth from '$lib/server/auth';
import type { Handle } from '@sveltejs/kit';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { getUserPermissions } from '$lib/server/services/rbac';
import { validateApiKey } from '$lib/server/services/api-keys';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale)
		});
	});

const handleAuth: Handle = async ({ event, resolve }) => {
	// 1. Check for API Key in Authorization header
	const authHeader = event.request.headers.get('authorization');
	if (authHeader?.startsWith('Bearer ')) {
		const apiKey = authHeader.substring(7);
		try {
			const validatedKey = await validateApiKey(apiKey);

			if (validatedKey) {
				// Find an active admin user for this tenant to impersonate
				const [adminUser] = await db
					.select()
					.from(users)
					.where(and(eq(users.tenantId, validatedKey.tenantId), eq(users.status, 'active')))
					.limit(1);

				if (adminUser) {
					const permissions = await getUserPermissions(adminUser.id);
					event.locals.user = {
						...adminUser,
						permissions
					};
					event.locals.session = null;
					return resolve(event);
				}
			}
		} catch (e) {
			console.error('API Key validation error:', e);
		}
	}

	// 2. Fallback to Session Cookie authentication
	const sessionToken = event.cookies.get(auth.sessionCookieName);

	if (!sessionToken) {
		event.locals.user = null;
		event.locals.session = null;
		return resolve(event);
	}

	const { session, user } = await auth.validateSessionToken(sessionToken);

	if (session && user) {
		auth.setSessionTokenCookie(event, sessionToken, session.expiresAt);

		// Load permissions
		const permissions = await getUserPermissions(user.id);

		event.locals.user = {
			...user,
			permissions
		};
		event.locals.session = session;
	} else {
		auth.deleteSessionTokenCookie(event);
		event.locals.user = null;
		event.locals.session = null;
	}

	return resolve(event);
};

export const handle: Handle = sequence(handleParaglide, handleAuth);
