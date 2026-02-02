import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { hash } from '@node-rs/argon2';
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
        .onConflictDoNothing()
        .returning();

    const tenantId = tenant?.id;

    // 2. Create System Roles
    console.log('Creating roles...');
    const rolesList = [
        { name: 'Super Admin', isSystem: true },
        { name: 'Tenant Admin', isSystem: true },
        { name: 'Desa Admin', isSystem: true },
        { name: 'Editor', isSystem: true },
        { name: 'Viewer', isSystem: true }
    ];

    for (const role of rolesList) {
        await db
            .insert(schema.roles)
            .values({
                tenantId: role.name === 'Super Admin' ? null : tenantId,
                name: role.name,
                isSystem: role.isSystem
            })
            .onConflictDoNothing();
    }

    // 3. Create permissions
    console.log('Creating permissions...');
    const perms = [
        { code: 'view_map', description: 'Can view maps' },
        { code: 'edit_map', description: 'Can edit maps' },
        { code: 'manage_users', description: 'Can manage users' },
        { code: 'manage_layers', description: 'Can manage layers' },
        { code: 'manage_tenants', description: 'Can manage tenants' }
    ];

    for (const p of perms) {
        await db.insert(schema.permissions).values(p).onConflictDoNothing();
    }

    // 4. Create Demo Users
    console.log('Creating demo users...');
    const passwordHash = await hash('password123', {
        memoryCost: 19456,
        timeCost: 2,
        outputLen: 32,
        parallelism: 1
    });

    const demoUsers = [
        {
            name: 'Admin User',
            email: 'admin@demo.com',
            passwordHash,
            status: 'active',
            tenantId: null // Global admin
        },
        {
            name: 'Tenant Admin',
            email: 'tenant@demo.com',
            passwordHash,
            status: 'active',
            tenantId
        },
        {
            name: 'Editor Demo',
            email: 'editor@demo.com',
            passwordHash,
            status: 'active',
            tenantId
        },
        {
            name: 'Viewer Demo',
            email: 'viewer@demo.com',
            passwordHash,
            status: 'active',
            tenantId
        }
    ];

    for (const user of demoUsers) {
        await db.insert(schema.users).values(user).onConflictDoNothing();
    }

    // 5. Create Demo Layers
    console.log('Creating demo layers...');
    if (tenantId) {
        const demoLayers = [
            {
                tenantId,
                name: 'Batas Desa',
                slug: 'batas-desa',
                geometryType: 'POLYGON',
                isPublic: true,
                isVersioned: true
            },
            {
                tenantId,
                name: 'Titik Fasilitas',
                slug: 'titik-fasilitas',
                geometryType: 'POINT',
                isPublic: true,
                isVersioned: true
            },
            {
                tenantId,
                name: 'Jalan Desa',
                slug: 'jalan-desa',
                geometryType: 'LINESTRING',
                isPublic: false,
                isVersioned: true
            }
        ];

        for (const layer of demoLayers) {
            await db.insert(schema.mapLayers).values(layer).onConflictDoNothing();
        }
    }

    console.log('✅ Seeding completed!');
    console.log('');
    console.log('📝 Demo Credentials:');
    console.log('   Email: admin@demo.com');
    console.log('   Password: password123');
    console.log('');

    await client.end();
}

main().catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
});

