import { sequence } from '@sveltejs/kit/hooks';
import * as auth from '$lib/server/auth';
import type { Handle } from '@sveltejs/kit';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { getUserPermissions } from '$lib/server/services/rbac';
import { validateApiKey } from '$lib/server/services/api-keys';
import { db } from '$lib/server/db';
import { users, systemConfigs } from '$lib/server/db/schema';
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

const handleMaintenance: Handle = async ({ event, resolve }) => {
	// 1. Check if maintenance mode is enabled
	try {
		const [config] = await db
			.select() // Explicitly select to avoid type issues if needed, but select() works
			.from(systemConfigs)
			.where(eq(systemConfigs.key, 'maintenance_mode'))
			.limit(1);

		if (config?.value === 'true') {
			// Exceptions:
			// 1. Admin Login routes
			if (event.url.pathname.startsWith('/login') || event.url.pathname.startsWith('/auth')) {
				return resolve(event);
			}

			// 2. System Admins (checked via auth handle, but auth runs AFTER this in sequence usually? No, sequence is ordered)
			// If we put handleMaintenance AFTER handleAuth, we can check event.locals.user.
			// If BEFORE, we can't.
			// Let's verify sequence order below.

			// If user is already logged in (session cookie), handleAuth would have populated locals.
			// But if handleMaintenance is FIRST, locals is empty.
			// Strategy: Put handleMaintenance AFTER handleAuth.
			if (event.locals.user && !event.locals.user.tenantId) {
				return resolve(event);
			}

			// If not authorized exceptions, return 503
			return new Response(
				`
                 <!DOCTYPE html>
                 <html lang="en">
                 <head>
                     <meta charset="utf-8" />
                     <meta name="viewport" content="width=device-width, initial-scale=1" />
                     <title>Maintenance - Peta Desa</title>
                     <style>
                         body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f9fafb; color: #1f2937; }
                         h1 { font-size: 2rem; margin-bottom: 1rem; }
                         p { color: #6b7280; }
                     </style>
                 </head>
                 <body>
                     <h1>System Under Maintenance</h1>
                     <p>We are currently upgrading the system. Please try again later.</p>
                 </body>
                 </html>
                 `,
				{
					status: 503,
					headers: { 'content-type': 'text/html' }
				}
			);
		}
	} catch (e) {
		console.error('Maintenance check failed:', e);
		// Fail open if DB is down? or Fail closed? Fail open for now.
	}

	return resolve(event);
};

export const handle: Handle = sequence(handleParaglide, handleAuth, handleMaintenance);
