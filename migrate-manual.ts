import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { sql } from 'drizzle-orm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Load .env
dotenv.config({ path: join(process.cwd(), '.env') });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('❌ DATABASE_URL is not set in .env');
    process.exit(1);
}

const client = postgres(connectionString);
const db = drizzle(client);

async function migrate() {
    console.log('🚀 Starting standalone manual migration for Phase 4...');

    try {
        // 1. Create api_keys table
        console.log('--- Creating api_keys table ---');
        await db.execute(sql`
			CREATE TABLE IF NOT EXISTS "api_keys" (
				"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
				"tenant_id" uuid NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
				"name" varchar(255) NOT NULL,
				"key_hash" varchar(255) NOT NULL UNIQUE,
				"prefix" varchar(10) NOT NULL,
				"last_used_at" timestamp,
				"expires_at" timestamp,
				"created_at" timestamp DEFAULT now() NOT NULL
			);
			CREATE INDEX IF NOT EXISTS "api_keys_tenant_id_idx" ON "api_keys" ("tenant_id");
			CREATE INDEX IF NOT EXISTS "api_keys_key_hash_idx" ON "api_keys" ("key_hash");
		`);

        // 2. Create webhooks table
        console.log('--- Creating webhooks table ---');
        await db.execute(sql`
			CREATE TABLE IF NOT EXISTS "webhooks" (
				"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
				"tenant_id" uuid NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
				"url" varchar(500) NOT NULL,
				"events" text[] NOT NULL,
				"secret" varchar(255) NOT NULL,
				"is_active" boolean DEFAULT true NOT NULL,
				"created_at" timestamp DEFAULT now() NOT NULL
			);
			CREATE INDEX IF NOT EXISTS "webhooks_tenant_id_idx" ON "webhooks" ("tenant_id");
		`);

        // 3. Create webhook_logs table
        console.log('--- Creating webhook_logs table ---');
        await db.execute(sql`
			CREATE TABLE IF NOT EXISTS "webhook_logs" (
				"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
				"webhook_id" uuid NOT NULL REFERENCES "webhooks"("id") ON DELETE CASCADE,
				"event" varchar(100) NOT NULL,
				"payload" jsonb NOT NULL,
				"response_status" integer,
				"response_body" text,
				"duration_ms" integer,
				"error" text,
				"created_at" timestamp DEFAULT now() NOT NULL
			);
			CREATE INDEX IF NOT EXISTS "webhook_logs_webhook_id_idx" ON "webhook_logs" ("webhook_id");
		`);

        // 4. Ensure map_layers has style column
        console.log('--- Ensuring map_layers has style column ---');
        await db.execute(sql`
			DO $$
			BEGIN
				IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='map_layers' AND column_name='style') THEN
					ALTER TABLE "map_layers" ADD COLUMN "style" jsonb DEFAULT '{"fill":"#3b82f6","stroke":"#2563eb","strokeWidth":2,"opacity":0.7,"pointSize":6}'::jsonb NOT NULL;
				END IF;
			END $$;
		`);

        console.log('✅ Manual migration completed successfully!');
        await client.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        await client.end();
        process.exit(1);
    }
}

migrate();
