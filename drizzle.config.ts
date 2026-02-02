import { defineConfig } from 'drizzle-kit';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	dialect: 'postgresql',
	dbCredentials: { url: process.env.DATABASE_URL },
	tablesFilter: [
		'tenants',
		'subscription_plans',
		'tenant_subscriptions',
		'tenant_usage',
		'provinces',
		'regencies',
		'districts',
		'villages',
		'users',
		'sessions',
		'roles',
		'permissions',
		'role_permissions',
		'user_roles',
		'map_layers',
		'map_features',
		'feature_versions',
		'attribute_fields',
		'layer_styles',
		'map_projects',
		'map_project_layers',
		'geoserver_workspaces',
		'geoserver_datastores',
		'geoserver_layers',
		'public_maps',
		'audit_logs',
		'api_keys',
		'webhooks',
		'webhook_logs'
	],
	verbose: true,
	strict: true
});
