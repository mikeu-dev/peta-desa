import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import 'dotenv/config';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set');
}

const client = postgres(process.env.DATABASE_URL);
const db = drizzle(client, { schema });

async function main() {
    console.log('🌱 Seeding database...');

    // 1. Create Default Tenant
    console.log('Creating demo tenant...');
    const [tenant] = await db
        .insert(schema.tenants)
        .values({
            name: 'Demo Kabupaten',
            slug: 'demo-kabupaten',
            domain: 'demo.petadesa.local',
            status: 'active'
        })
        .returning();

    // 2. Create System Roles
    console.log('Creating roles...');
    const rolesList = [
        { name: 'Super Admin', isSystem: true },
        { name: 'Tenant Admin', isSystem: true },
        { name: 'Desa Admin', isSystem: true },
        { name: 'Editor', isSystem: true },
        { name: 'Viewer', isSystem: true }
    ];

    const createdRoles = [];
    for (const role of rolesList) {
        const [r] = await db
            .insert(schema.roles)
            .values({
                // Super Admin is global (null tenantId), others belong to tenant
                tenantId: role.name === 'Super Admin' ? null : tenant.id,
                name: role.name,
                isSystem: role.isSystem
            })
            .returning();
        createdRoles.push(r);
    }

    // 3. Create permissions (Sample)
    const perms = [
        { code: 'view_map', description: 'Can view maps' },
        { code: 'edit_map', description: 'Can edit maps' },
        { code: 'manage_users', description: 'Can manage users' }
    ];

    for (const p of perms) {
        await db.insert(schema.permissions).values(p).onConflictDoNothing().execute();
    }

    console.log('✅ Seeding completed!');
    await client.end();
}

main().catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
});
