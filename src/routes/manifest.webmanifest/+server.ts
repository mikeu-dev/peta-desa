import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
    const manifest = {
        name: 'Peta Desa Enterprise',
        short_name: 'PetaDesa',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#570df8', // Primary color (DaisyUI)
        description: 'Sistem Informasi Geografis dan Manajemen Desa',
        icons: [
            {
                src: '/favicon.png',
                sizes: '192x192',
                type: 'image/png'
            },
            {
                src: '/favicon.png',
                sizes: '512x512',
                type: 'image/png'
            }
        ]
        // In a real app we'd generate proper icons and maybe use a maskable one
    };

    return new Response(JSON.stringify(manifest), {
        headers: {
            'Content-Type': 'application/manifest+json'
        }
    });
};
