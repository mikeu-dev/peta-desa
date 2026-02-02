<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const stats = $derived([
		{ label: 'Layers', value: data.stats.layers, icon: 'map', color: 'primary' },
		{ label: 'Features', value: data.stats.features, icon: 'marker', color: 'secondary' },
		{ label: 'Users', value: data.stats.users, icon: 'users', color: 'accent' }
	]);
</script>

<svelte:head>
	<title>Dashboard - {data.tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div>
		<h1 class="text-3xl font-bold">Dashboard</h1>
		<p class="text-base-content/60">Selamat datang di {data.tenant.name}</p>
	</div>

	<!-- Stats -->
	<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
		{#each stats as stat}
			<div class="card bg-base-100 shadow-sm">
				<div class="card-body">
					<div class="flex items-center gap-4">
						<div class="rounded-lg p-3 bg-{stat.color}/10">
							{#if stat.icon === 'map'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-6 w-6 text-{stat.color}"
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
							{:else if stat.icon === 'marker'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-6 w-6 text-{stat.color}"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
									/>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
									/>
								</svg>
							{:else if stat.icon === 'users'}
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-6 w-6 text-{stat.color}"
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
							{/if}
						</div>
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
				<h2 class="card-title gap-2">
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
							d="M13 10V3L4 14h7v7l9-11h-7z"
						/>
					</svg>
					Quick Actions
				</h2>
				<div class="mt-2 flex flex-wrap gap-2">
					<a href="/{data.tenant.slug}/layers/create" class="btn gap-2 btn-sm btn-primary">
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
								d="M12 4v16m8-8H4"
							/>
						</svg>
						New Layer
					</a>
					<a href="/{data.tenant.slug}/map" class="btn gap-2 btn-sm btn-secondary">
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
								d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
							/>
						</svg>
						View Map
					</a>
					<a href="/{data.tenant.slug}/users/invite" class="btn gap-2 btn-sm btn-accent">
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
								d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
							/>
						</svg>
						Invite User
					</a>
				</div>
			</div>
		</div>

		<!-- Recent Layers -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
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
							d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
						/>
					</svg>
					Recent Layers
				</h2>
				{#if data.recentLayers.length === 0}
					<div class="py-4 text-center text-base-content/60">
						<p>No layers yet. Create your first layer!</p>
					</div>
				{:else}
					<div class="mt-2 space-y-2">
						{#each data.recentLayers as layer}
							<a
								href="/{data.tenant.slug}/layers/{layer.id}"
								class="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-base-200"
							>
								{#if layer.geometryType === 'POINT' || layer.geometryType === 'MULTIPOINT'}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5 text-info"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
										/>
									</svg>
								{:else if layer.geometryType === 'LINESTRING' || layer.geometryType === 'MULTILINESTRING'}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5 text-warning"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
										/>
									</svg>
								{:else}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5 text-primary"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z"
										/>
									</svg>
								{/if}
								<div class="min-w-0 flex-1">
									<p class="truncate font-medium">{layer.name}</p>
									<p class="text-xs text-base-content/60">{layer.createdAt}</p>
								</div>
								{#if layer.isPublic}
									<span class="badge badge-xs badge-success">Public</span>
								{/if}
							</a>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</div>

	<!-- Subscription Info -->
	{#if data.subscription}
		<div class="card bg-gradient-to-r from-primary/10 to-secondary/10 shadow-sm">
			<div class="card-body">
				<div class="flex flex-wrap items-center justify-between gap-4">
					<div>
						<h3 class="font-bold">Plan: {data.subscription.planName}</h3>
						{#if data.subscription.endDate}
							<p class="text-sm text-base-content/60">
								Berlaku hingga: {new Date(data.subscription.endDate).toLocaleDateString('id-ID')}
							</p>
						{/if}
					</div>
					<a href="/{data.tenant.slug}/settings/billing" class="btn btn-sm btn-primary">
						Upgrade Plan
					</a>
				</div>
			</div>
		</div>
	{/if}
</div>
