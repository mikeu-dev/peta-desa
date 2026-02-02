<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Layers - {data.tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-3xl font-bold">Layers</h1>
			<p class="text-base-content/60">Manage GIS layers</p>
		</div>
		<a href="/{data.tenant.slug}/layers/create" class="btn gap-2 btn-primary">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			New Layer
		</a>
	</div>

	{#if data.layers.length === 0}
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body py-12 text-center">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mx-auto mb-4 h-16 w-16 text-base-content/30"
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
				<h3 class="text-lg font-bold">No layers yet</h3>
				<p class="mb-4 text-base-content/60">Create your first GIS layer to get started</p>
				<a href="/{data.tenant.slug}/layers/create" class="btn btn-primary"> Create First Layer </a>
			</div>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
			{#each data.layers as layer}
				<div class="card bg-base-100 shadow-sm transition-shadow hover:shadow-md">
					<div class="card-body">
						<div class="flex items-start gap-3">
							<div class="rounded-lg bg-base-200 p-2">
								{#if layer.geometryType === 'POINT' || layer.geometryType === 'MULTIPOINT'}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-6 w-6 text-info"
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
										class="h-6 w-6 text-warning"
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
										class="h-6 w-6 text-primary"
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
							</div>
							<div class="min-w-0 flex-1">
								<h3 class="truncate font-bold">{layer.name}</h3>
								<p class="text-xs text-base-content/60">{layer.geometryType}</p>
							</div>
						</div>

						<div class="mt-3 flex flex-wrap gap-1">
							{#if layer.isPublic}
								<span class="badge badge-sm badge-success">Public</span>
							{:else}
								<span class="badge badge-ghost badge-sm">Private</span>
							{/if}
							{#if layer.isPublished}
								<span class="badge badge-sm badge-info">Published</span>
							{/if}
						</div>

						<div class="mt-2 text-sm text-base-content/60">
							<span class="font-medium">{layer.featureCount}</span> features
						</div>

						<div class="mt-4 card-actions justify-end">
							<a href="/{data.tenant.slug}/layers/{layer.id}" class="btn btn-ghost btn-sm">
								View
							</a>
							<a
								href="/{data.tenant.slug}/layers/{layer.id}/style"
								class="btn text-primary btn-ghost btn-sm"
							>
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
										d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.172-1.172a4 4 0 115.656 5.656L10 17.657"
									/>
								</svg>
								Style
							</a>
							<a href="/{data.tenant.slug}/layers/{layer.id}/edit" class="btn btn-ghost btn-sm">
								Edit
							</a>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
