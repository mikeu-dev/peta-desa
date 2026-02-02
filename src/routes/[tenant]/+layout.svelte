<script lang="ts">
	import type { LayoutServerData } from './$types';
	import { page } from '$app/state';
	import BottomNav from '$lib/components/mobile/BottomNav.svelte';

	let { data, children }: { data: LayoutServerData; children: any } = $props();

	const navItems = $derived([
		{ href: `/${data.tenant.slug}`, label: 'Dashboard', icon: 'dashboard' },
		{ href: `/${data.tenant.slug}/analytics`, label: 'Analytics', icon: 'analytics' },
		{ href: `/${data.tenant.slug}/layers`, label: 'Layers', icon: 'map' },
		{ href: `/${data.tenant.slug}/import`, label: 'Import', icon: 'upload' },
		{ href: `/${data.tenant.slug}/users`, label: 'Users', icon: 'users' },
		{ href: `/${data.tenant.slug}/reports`, label: 'Laporan Masyarakat', icon: 'reports' },
		{ href: `/${data.tenant.slug}/settings/audit`, label: 'Audit Logs', icon: 'audit' },

		{ href: `/${data.tenant.slug}/settings/api`, label: 'API Access', icon: 'api' }, // NEW
		{ href: `/${data.tenant.slug}/settings/webhooks`, label: 'Webhooks', icon: 'webhooks' }, // NEW
		{ href: `/${data.tenant.slug}/settings`, label: 'Settings', icon: 'settings' }
	]);

	function isActive(href: string): boolean {
		const current = page.url.pathname;
		if (href === `/${data.tenant.slug}`) {
			return current === `/${data.tenant.slug}`;
		}
		return current.startsWith(href);
	}

	// Calculate usage percentages
	const storagePercent = $derived(
		data.subscription
			? Math.min((data.usage.usedStorageMb / data.subscription.maxStorageMb) * 100, 100)
			: 0
	);
	const layersPercent = $derived(
		data.subscription
			? Math.min((data.usage.totalLayers / data.subscription.maxLayers) * 100, 100)
			: 0
	);
</script>

<div class="drawer lg:drawer-open">
	<input id="tenant-drawer" type="checkbox" class="drawer-toggle" />

	<!-- Main Content -->
	<div class="drawer-content min-h-screen bg-base-200 pb-16 lg:pb-0">
		<!-- Added padding-bottom for BottomNav -->
		<BottomNav tenantSlug={data.tenant.slug} />

		<!-- Mobile navbar -->
		<div class="navbar bg-base-100 shadow-sm lg:hidden">
			<div class="flex-none">
				<label for="tenant-drawer" class="drawer-button btn btn-square btn-ghost">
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
				<span class="text-xl font-bold">{data.tenant.name}</span>
			</div>
		</div>

		<!-- Page Content -->
		<div class="p-4 lg:p-8">
			{@render children()}
		</div>
	</div>

	<!-- Sidebar -->
	<div class="drawer-side z-40">
		<label for="tenant-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
		<aside class="flex min-h-screen w-72 flex-col border-r border-base-300 bg-base-100">
			<!-- Tenant Header -->
			<div class="border-b border-base-300 p-6">
				<div class="flex items-center gap-3">
					<div class="placeholder avatar">
						<div class="w-12 rounded-lg bg-primary text-primary-content">
							<span class="text-xl">{data.tenant.name.charAt(0)}</span>
						</div>
					</div>
					<div class="min-w-0 flex-1">
						<h1 class="truncate font-bold">{data.tenant.name}</h1>
						<p class="text-xs text-base-content/60">/{data.tenant.slug}</p>
					</div>
				</div>
			</div>

			<!-- Navigation -->
			<ul class="menu flex-1 gap-1 p-4">
				{#each navItems as item}
					<li>
						<a href={item.href} class:active={isActive(item.href)}>
							{#if item.icon === 'dashboard'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
									/>
								</svg>
							{:else if item.icon === 'map'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
									/>
								</svg>
							{:else if item.icon === 'analytics'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
									/>
								</svg>
							{:else if item.icon === 'audit'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
									/>
								</svg>
							{:else if item.icon === 'reports'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
									/>
								</svg>
							{:else if item.icon === 'users'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
									/>
								</svg>
							{:else if item.icon === 'upload'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
									/>
								</svg>
							{:else if item.icon === 'api'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-3c0-.265.105-.52.293-.707l5.95-5.95A6 6 0 1121 9z"
									/>
								</svg>
							{:else if item.icon === 'webhooks'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
									/>
								</svg>
							{:else if item.icon === 'settings'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
									/>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
									/>
								</svg>
							{/if}
							{item.label}
						</a>
					</li>
				{/each}
			</ul>

			<!-- Usage Summary -->
			{#if data.subscription}
				<div class="border-t border-base-300 p-4">
					<p class="mb-3 text-xs font-semibold text-base-content/60 uppercase">Usage</p>
					<div class="space-y-3">
						<div>
							<div class="mb-1 flex justify-between text-xs">
								<span>Storage</span>
								<span>{data.usage.usedStorageMb} / {data.subscription.maxStorageMb} MB</span>
							</div>
							<progress class="progress w-full progress-primary" value={storagePercent} max="100"
							></progress>
						</div>
						<div>
							<div class="mb-1 flex justify-between text-xs">
								<span>Layers</span>
								<span>{data.usage.totalLayers} / {data.subscription.maxLayers}</span>
							</div>
							<progress class="progress w-full progress-secondary" value={layersPercent} max="100"
							></progress>
						</div>
					</div>
					<div class="mt-3">
						<span class="badge badge-sm">{data.subscription.planName}</span>
						{#if data.subscription.status === 'active'}
							<span class="ml-1 badge badge-sm badge-success">Active</span>
						{:else}
							<span class="ml-1 badge badge-sm badge-warning">{data.subscription.status}</span>
						{/if}
					</div>
				</div>
			{/if}

			<!-- User Info -->
			<div class="border-t border-base-300 p-4">
				{#if data.user}
					<div class="mb-3 flex items-center gap-3">
						<div class="placeholder avatar">
							<div class="w-10 rounded-full bg-neutral text-neutral-content">
								<span>{data.user.name?.charAt(0) || '?'}</span>
							</div>
						</div>
						<div class="min-w-0 flex-1">
							<p class="truncate text-sm font-medium">{data.user.name}</p>
							<p class="truncate text-xs text-base-content/60">{data.user.email}</p>
						</div>
					</div>
					<a href="/admin" class="btn w-full gap-2 btn-ghost btn-sm">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
							/>
						</svg>
						Super Admin
					</a>
				{:else}
					<a href="/{data.tenant.slug}/login" class="btn w-full btn-sm btn-primary">Login</a>
				{/if}
			</div>
		</aside>
	</div>
</div>
