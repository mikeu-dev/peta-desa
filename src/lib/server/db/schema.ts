import { sql } from 'drizzle-orm';
import {
	pgTable,
	uuid,
	text,
	varchar,
	timestamp,
	boolean,
	integer,
	bigint,
	date,
	jsonb,
	primaryKey,
	unique,
	index,
	geometry,
	numeric
} from 'drizzle-orm/pg-core';

// --- TENANTS & SAAS CORE ---

export const tenants = pgTable('tenants', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: varchar('name', { length: 255 }).notNull(),
	slug: varchar('slug', { length: 255 }).notNull().unique(),
	domain: varchar('domain', { length: 255 }),
	logoUrl: text('logo_url'),
	primaryColor: varchar('primary_color', { length: 20 }),
	defaultCenter: jsonb('default_center').$type<[number, number]>(),
	defaultZoom: integer('default_zoom').default(12),
	status: varchar('status', { length: 50 }).default('active').notNull(), // active, suspended, archived
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const subscriptionPlans = pgTable('subscription_plans', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: varchar('name', { length: 255 }).notNull(),
	maxUsers: integer('max_users').default(1).notNull(),
	maxDesa: integer('max_desa').default(1).notNull(),
	maxLayers: integer('max_layers').default(5).notNull(),
	maxFeatures: bigint('max_features', { mode: 'number' }).default(1000).notNull(),
	maxStorageMb: integer('max_storage_mb').default(100).notNull(),
	allowPublicMap: boolean('allow_public_map').default(false).notNull(),
	features: jsonb('features').default({}).notNull()
});

export const tenantSubscriptions = pgTable('tenant_subscriptions', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	planId: uuid('plan_id')
		.references(() => subscriptionPlans.id)
		.notNull(),
	startDate: date('start_date').notNull(),
	endDate: date('end_date'),
	status: varchar('status', { length: 50 }).notNull() // active, expired, cancelled
});

export const tenantUsage = pgTable('tenant_usage', {
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.primaryKey(),
	usedStorageMb: integer('used_storage_mb').default(0).notNull(),
	totalLayers: integer('total_layers').default(0).notNull(),
	totalFeatures: bigint('total_features', { mode: 'number' }).default(0).notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// --- REGIONAL HIERARCHY ---

export const provinces = pgTable('provinces', {
	id: uuid('id').defaultRandom().primaryKey(),
	code: varchar('code', { length: 10 }).notNull().unique(),
	name: varchar('name', { length: 255 }).notNull(),
	geom: geometry('geom', { type: 'MultiPolygon', srid: 4326 })
});

export const regencies = pgTable('regencies', {
	id: uuid('id').defaultRandom().primaryKey(),
	provinceId: uuid('province_id')
		.references(() => provinces.id)
		.notNull(),
	code: varchar('code', { length: 10 }).notNull().unique(),
	name: varchar('name', { length: 255 }).notNull(),
	geom: geometry('geom', { type: 'MultiPolygon', srid: 4326 })
});

export const districts = pgTable('districts', {
	id: uuid('id').defaultRandom().primaryKey(),
	regencyId: uuid('regency_id')
		.references(() => regencies.id)
		.notNull(),
	code: varchar('code', { length: 10 }).notNull().unique(),
	name: varchar('name', { length: 255 }).notNull(),
	geom: geometry('geom', { type: 'MultiPolygon', srid: 4326 })
});

export const villages = pgTable('villages', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id').references(() => tenants.id), // Link village to tenant
	districtId: uuid('district_id')
		.references(() => districts.id)
		.notNull(),
	code: varchar('code', { length: 20 }).notNull().unique(),
	name: varchar('name', { length: 255 }).notNull(),
	areaHa: numeric('area_ha'),
	boundary: geometry('boundary', { type: 'Polygon', srid: 4326 }),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

// --- USERS & AUTH ---

export const users = pgTable('users', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id').references(() => tenants.id),
	villageId: uuid('village_id').references(() => villages.id),
	name: varchar('name', { length: 255 }).notNull(),
	email: varchar('email', { length: 255 }).notNull().unique(),
	passwordHash: varchar('password_hash', { length: 255 }).notNull(),
	status: varchar('status', { length: 50 }).default('active').notNull(),
	lastLogin: timestamp('last_login'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export const sessions = pgTable('sessions', {
	id: text('id').primaryKey(),
	userId: uuid('user_id')
		.references(() => users.id)
		.notNull(),
	expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull()
});

export type Session = typeof sessions.$inferSelect;

export const roles = pgTable('roles', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id').references(() => tenants.id),
	name: varchar('name', { length: 100 }).notNull(),
	isSystem: boolean('is_system').default(false).notNull()
});

export const permissions = pgTable('permissions', {
	id: uuid('id').defaultRandom().primaryKey(),
	code: varchar('code', { length: 100 }).notNull().unique(),
	description: text('description')
});

export const rolePermissions = pgTable(
	'role_permissions',
	{
		roleId: uuid('role_id')
			.references(() => roles.id)
			.notNull(),
		permissionId: uuid('permission_id')
			.references(() => permissions.id)
			.notNull()
	},
	(t) => [primaryKey({ columns: [t.roleId, t.permissionId] })]
);

export const userRoles = pgTable(
	'user_roles',
	{
		userId: uuid('user_id')
			.references(() => users.id)
			.notNull(),
		roleId: uuid('role_id')
			.references(() => roles.id)
			.notNull()
	},
	(t) => [primaryKey({ columns: [t.userId, t.roleId] })]
);

// --- GIS LAYERS & FEATURES ---

export const mapLayers = pgTable('map_layers', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	villageId: uuid('village_id').references(() => villages.id),
	name: varchar('name', { length: 255 }).notNull(),
	slug: varchar('slug', { length: 255 }).notNull(), // Unique per tenant? handled in app logic
	geometryType: varchar('geometry_type', { length: 50 }).notNull(), // POINT, LINESTRING, POLYGON
	srid: integer('srid').default(4326).notNull(),
	isPublic: boolean('is_public').default(false).notNull(),
	isVersioned: boolean('is_versioned').default(true).notNull(),
	isLocked: boolean('is_locked').default(false).notNull(),
	createdBy: uuid('created_by').references(() => users.id),
	style: jsonb('style').default({
		fill: '#3b82f6',
		stroke: '#2563eb',
		strokeWidth: 2,
		opacity: 0.7,
		pointSize: 6
	}).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	deletedAt: timestamp('deleted_at')
});

// Using partitioning logic is complex in Drizzle, usually handled by raw SQL migration
// We define the table here as standard.
export const mapFeatures = pgTable(
	'map_features',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		layerId: uuid('layer_id')
			.references(() => mapLayers.id)
			.notNull(),
		geom: geometry('geom', { type: 'geometry', srid: 4326 }).notNull(),
		properties: jsonb('properties').default({}).notNull(), // JSONB Optimization
		currentVersion: integer('current_version').default(1).notNull(),
		createdBy: uuid('created_by').references(() => users.id),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull(),
		deletedAt: timestamp('deleted_at')
	},

	(t) => [index('map_features_layer_id_idx').on(t.layerId), index('map_features_geom_idx').using('gist', t.geom)]
);

export const featureVersions = pgTable('feature_versions', {
	id: uuid('id').defaultRandom().primaryKey(),
	featureId: uuid('feature_id')
		.references(() => mapFeatures.id)
		.notNull(),
	geom: geometry('geom', { srid: 4326 }).notNull(),
	properties: jsonb('properties').default({}).notNull(),
	version: integer('version').notNull(),
	editedBy: uuid('edited_by').references(() => users.id),
	editReason: text('edit_reason'),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const attributeFields = pgTable('attribute_fields', {
	id: uuid('id').defaultRandom().primaryKey(),
	layerId: uuid('layer_id')
		.references(() => mapLayers.id)
		.notNull(),
	name: varchar('name', { length: 255 }).notNull(),
	dataType: varchar('data_type', { length: 50 }).notNull(), // string, number, boolean, date
	isRequired: boolean('is_required').default(false).notNull(),
	isUnique: boolean('is_unique').default(false).notNull()
});

// --- STYLING & MAP PROJECTS ---

export const layerStyles = pgTable('layer_styles', {
	id: uuid('id').defaultRandom().primaryKey(),
	layerId: uuid('layer_id')
		.references(() => mapLayers.id)
		.notNull(),
	styleFormat: varchar('style_format', { length: 50 }).default('SLD').notNull(),
	definition: text('definition').notNull(),
	isDefault: boolean('is_default').default(false).notNull()
});

export const mapProjects = pgTable('map_projects', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	villageId: uuid('village_id').references(() => villages.id),
	name: varchar('name', { length: 255 }).notNull(),
	description: text('description'),
	isPublic: boolean('is_public').default(false).notNull()
});

export const mapProjectLayers = pgTable(
	'map_project_layers',
	{
		projectId: uuid('project_id')
			.references(() => mapProjects.id)
			.notNull(),
		layerId: uuid('layer_id')
			.references(() => mapLayers.id)
			.notNull(),
		zIndex: integer('z_index').default(0).notNull(),
		visible: boolean('visible').default(true).notNull()
	},
	(t) => [primaryKey({ columns: [t.projectId, t.layerId] })]
);

// --- GEOSERVER INTEGRATION ---

export const geoserverWorkspaces = pgTable('geoserver_workspaces', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	name: varchar('name', { length: 255 }).notNull().unique()
});

export const geoserverDatastores = pgTable('geoserver_datastores', {
	id: uuid('id').defaultRandom().primaryKey(),
	workspaceId: uuid('workspace_id')
		.references(() => geoserverWorkspaces.id)
		.notNull(),
	name: varchar('name', { length: 255 }).notNull(),
	connection: jsonb('connection').notNull()
});

export const geoserverLayers = pgTable('geoserver_layers', {
	id: uuid('id').defaultRandom().primaryKey(),
	layerId: uuid('layer_id')
		.references(() => mapLayers.id)
		.notNull(),
	datastoreId: uuid('datastore_id')
		.references(() => geoserverDatastores.id)
		.notNull(),
	published: boolean('published').default(false).notNull(),
	wmsEnabled: boolean('wms_enabled').default(false).notNull(),
	wfsEnabled: boolean('wfs_enabled').default(false).notNull(),
	wmtsEnabled: boolean('wmts_enabled').default(false).notNull()
});

// --- PUBLIC SHARING ---

export const publicMaps = pgTable('public_maps', {
	id: uuid('id').defaultRandom().primaryKey(),
	mapProjectId: uuid('map_project_id')
		.references(() => mapProjects.id)
		.notNull(),
	shareToken: varchar('share_token', { length: 255 }).notNull().unique(),
	expiresAt: timestamp('expires_at'),
	viewCount: integer('view_count').default(0).notNull()
});

// --- AUDIT LOGS ---

export const auditLogs = pgTable('audit_logs', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id').references(() => tenants.id),
	userId: uuid('user_id').references(() => users.id),
	action: varchar('action', { length: 255 }).notNull(),
	entity: varchar('entity', { length: 255 }).notNull(),
	entityId: uuid('entity_id'),
	metadata: jsonb('metadata'),
	ipAddress: varchar('ip_address', { length: 45 }),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

// --- API & INTEGRATIONS ---
export const apiKeys = pgTable('api_keys', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	name: varchar('name', { length: 255 }).notNull(),
	keyHash: varchar('key_hash', { length: 255 }).notNull().unique(),
	prefix: varchar('prefix', { length: 10 }).notNull(), // first 8 chars or so
	lastUsedAt: timestamp('last_used_at'),
	expiresAt: timestamp('expires_at'),
	createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => [
	index('api_keys_tenant_id_idx').on(t.tenantId),
	index('api_keys_key_hash_idx').on(t.keyHash)
]);

export const webhooks = pgTable('webhooks', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	url: varchar('url', { length: 500 }).notNull(),
	events: text('events').array().notNull(), // array of event names
	secret: varchar('secret', { length: 255 }).notNull(),
	isActive: boolean('is_active').default(true).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => [
	index('webhooks_tenant_id_idx').on(t.tenantId)
]);

export const webhookLogs = pgTable('webhook_logs', {
	id: uuid('id').defaultRandom().primaryKey(),
	webhookId: uuid('webhook_id')
		.references(() => webhooks.id)
		.notNull(),
	event: varchar('event', { length: 100 }).notNull(),
	payload: jsonb('payload').notNull(),
	responseStatus: integer('response_status'),
	responseBody: text('response_body'),
	durationMs: integer('duration_ms'),
	error: text('error'),
	createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => [
	index('webhook_logs_webhook_id_idx').on(t.webhookId)
]);
// --- BILLING & COMMERCE ---

export const invoices = pgTable('invoices', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	subscriptionId: uuid('subscription_id')
		.references(() => tenantSubscriptions.id),
	amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
	currency: varchar('currency', { length: 3 }).default('IDR').notNull(),
	status: varchar('status', { length: 50 }).default('pending').notNull(), // pending, paid, failed, cancelled, overdue
	dueDate: timestamp('due_date').notNull(),
	paidAt: timestamp('paid_at'),
	items: jsonb('items').default([]).notNull(), // [{ description, amount }]
	metadata: jsonb('metadata').default({}).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (t) => [
	index('invoices_tenant_id_idx').on(t.tenantId),
	index('invoices_status_idx').on(t.status)
]);

export const payments = pgTable('payments', {
	id: uuid('id').defaultRandom().primaryKey(),
	invoiceId: uuid('invoice_id')
		.references(() => invoices.id)
		.notNull(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	method: varchar('method', { length: 100 }), // credit_card, bank_transfer, ewallet
	externalId: varchar('external_id', { length: 255 }).unique(), // Midtrans order_id/transaction_id
	amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
	status: varchar('status', { length: 50 }).notNull(), // pending, success, failure, settlement, cancel, expire
	rawResponse: jsonb('raw_response'),
	createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => [
	index('payments_invoice_id_idx').on(t.invoiceId),
	index('payments_tenant_id_idx').on(t.tenantId),
	index('payments_external_id_idx').on(t.externalId)
]);

export const tenantInvitations = pgTable('tenant_invitations', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	email: varchar('email', { length: 255 }).notNull(),
	roleId: uuid('role_id')
		.references(() => roles.id)
		.notNull(),
	token: varchar('token', { length: 255 }).notNull().unique(),
	expiresAt: timestamp('expires_at').notNull(),
	acceptedAt: timestamp('accepted_at'),
	createdBy: uuid('created_by')
		.references(() => users.id)
		.notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => [
	index('tenant_invitations_tenant_id_idx').on(t.tenantId),
	index('tenant_invitations_token_idx').on(t.token)
]);

export const publicReports = pgTable('public_reports', {
	id: uuid('id').defaultRandom().primaryKey(),
	tenantId: uuid('tenant_id')
		.references(() => tenants.id)
		.notNull(),
	reporterName: varchar('reporter_name', { length: 255 }),
	reporterContact: varchar('reporter_contact', { length: 255 }),
	category: varchar('category', { length: 100 }).notNull(), // e.g., 'Infra', 'Service', 'Safety'
	description: text('description').notNull(),
	geom: geometry('geom', {
		type: 'point',
		srid: 4326
	}).notNull(),
	status: varchar('status', { length: 50 }).default('pending').notNull(), // pending, investigated, resolved, rejected
	photoUrl: varchar('photo_url', { length: 500 }),
	adminNotes: text('admin_notes'),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (t) => [
	index('public_reports_tenant_id_idx').on(t.tenantId),
	index('public_reports_status_idx').on(t.status)
]);

export const layerSchemas = pgTable('layer_schemas', {
	id: uuid('id').defaultRandom().primaryKey(),
	layerId: uuid('layer_id')
		.references(() => mapLayers.id, { onDelete: 'cascade' })
		.notNull(),
	fieldName: varchar('field_name', { length: 100 }).notNull(),
	displayName: varchar('display_name', { length: 100 }).notNull(),
	fieldType: varchar('field_type', { length: 50 }).default('text').notNull(), // text, number, select, date
	options: jsonb('options'), // For select type: { values: ['A', 'B'] }
	isRequired: boolean('is_required').default(false).notNull(),
	order: integer('order').default(0).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => [
	index('layer_schemas_layer_id_idx').on(t.layerId)
]);





export const systemConfigs = pgTable('system_configs', {
	key: varchar('key', { length: 100 }).primaryKey(),
	value: text('value'),
	isSecret: boolean('is_secret').default(false).notNull(),
	description: text('description'),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});
