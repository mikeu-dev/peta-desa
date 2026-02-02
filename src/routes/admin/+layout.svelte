<script lang="ts">
	import type { LayoutServerData } from './$types';
	import { page } from '$app/state';

	let { data, children }: { data: LayoutServerData; children: any } = $props();

	const navItems = [
		{ href: '/admin', label: 'Dashboard', icon: '📊' },
		{ href: '/admin/tenants', label: 'Tenants', icon: '🏢' },
		{ href: '/admin/users', label: 'Users', icon: '👥' },
		{ href: '/admin/layers', label: 'Layers', icon: '🗺️' },
		{ href: '/admin/settings', label: 'Settings', icon: '⚙️' }
	];

	function isActive(href: string): boolean {
		if (href === '/admin') {
			return page.url.pathname === '/admin';
		}
		return page.url.pathname.startsWith(href);
	}
</script>

<div class="drawer lg:drawer-open">
	<input id="admin-drawer" type="checkbox" class="drawer-toggle" />

	<!-- Main Content -->
	<div class="drawer-content min-h-screen bg-base-200">
		<!-- Mobile navbar -->
		<div class="navbar bg-base-100 shadow-sm lg:hidden">
			<div class="flex-none">
				<label for="admin-drawer" class="drawer-button btn btn-square btn-ghost">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						class="inline-block h-5 w-5 stroke-current"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					</svg>
				</label>
			</div>
			<div class="flex-1">
				<span class="text-xl font-bold">🗺️ Peta Desa</span>
			</div>
		</div>

		<!-- Page Content -->
		<div class="p-4 lg:p-8">
			{@render children()}
		</div>
	</div>

	<!-- Sidebar -->
	<div class="drawer-side z-40">
		<label for="admin-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
		<aside class="min-h-screen w-72 border-r border-base-300 bg-base-100">
			<!-- Logo -->
			<div class="border-b border-base-300 p-6">
				<h1 class="text-2xl font-bold">🗺️ Peta Desa</h1>
				<p class="text-sm text-base-content/60">Admin Panel</p>
			</div>

			<!-- Navigation -->
			<ul class="menu gap-1 p-4">
				{#each navItems as item}
					<li>
						<a href={item.href} class:active={isActive(item.href)}>
							<span class="text-lg">{item.icon}</span>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>

			<!-- User Info -->
			<div class="mt-auto border-t border-base-300 p-4">
				{#if data.user}
					<div class="mb-3 flex items-center gap-3">
						<div class="placeholder avatar">
							<div class="w-10 rounded-full bg-primary text-primary-content">
								<span class="text-lg">{data.user.name?.charAt(0) || '?'}</span>
							</div>
						</div>
						<div class="min-w-0 flex-1">
							<p class="truncate font-medium">{data.user.name}</p>
							<p class="truncate text-sm text-base-content/60">{data.user.email}</p>
						</div>
					</div>
					<form method="post" action="/admin?/logout">
						<button type="submit" class="btn w-full btn-outline btn-sm btn-error"> Logout </button>
					</form>
				{/if}
			</div>
		</aside>
	</div>
</div>
