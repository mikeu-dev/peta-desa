<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();

	const stats = $derived([
		{ label: 'Total Tenants', value: data.stats.tenants, icon: '🏢', color: 'primary' },
		{ label: 'Total Users', value: data.stats.users, icon: '👥', color: 'secondary' },
		{ label: 'Total Layers', value: data.stats.layers, icon: '🗺️', color: 'accent' },
		{ label: 'Total Features', value: data.stats.features, icon: '📍', color: 'info' }
	]);
</script>

<svelte:head>
	<title>Dashboard - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div>
		<h1 class="text-3xl font-bold">Dashboard</h1>
		<p class="text-base-content/60">Overview sistem Peta Desa</p>
	</div>

	<!-- Stats -->
	<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
		{#each stats as stat}
			<div class="card bg-base-100 shadow-sm">
				<div class="card-body">
					<div class="flex items-center gap-4">
						<div class="text-4xl">{stat.icon}</div>
						<div>
							<p class="text-3xl font-bold">{stat.value.toLocaleString()}</p>
							<p class="text-sm text-base-content/60">{stat.label}</p>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<!-- Content Grid -->
	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Quick Actions -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title">🚀 Quick Actions</h2>
				<div class="mt-2 flex flex-wrap gap-2">
					<a href="/admin/tenants/create" class="btn btn-sm btn-primary"> ➕ New Tenant </a>
					<a href="/admin/layers/create" class="btn btn-sm btn-secondary"> 🗺️ New Layer </a>
					<a href="/admin/users/create" class="btn btn-sm btn-accent"> 👤 New User </a>
				</div>
			</div>
		</div>

		<!-- Recent Activity -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title">📊 Recent Activity</h2>
				{#if data.recentActivity.length === 0}
					<div class="py-8 text-center text-base-content/60">
						<p>No recent activity</p>
					</div>
				{:else}
					<div class="mt-2 space-y-2">
						{#each data.recentActivity as activity}
							<div class="flex items-center gap-3 rounded-lg bg-base-200 p-2">
								<span class="badge badge-ghost">{activity.action}</span>
								<span class="flex-1 text-sm">{activity.entity}</span>
								<span class="text-xs text-base-content/60">{activity.createdAt}</span>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>
