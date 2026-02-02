<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<svelte:head>
	<title>Layers - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-3xl font-bold">Layers</h1>
			<p class="text-base-content/60">Manage GIS layers</p>
		</div>
		<a href="/admin/layers/create" class="btn gap-2 btn-primary">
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

	<div class="card bg-base-100 shadow-sm">
		<div class="overflow-x-auto">
			<table class="table">
				<thead>
					<tr>
						<th>Name</th>
						<th>Type</th>
						<th>Tenant</th>
						<th>Public</th>
						<th>Published</th>
						<th>Created</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.layers as layer}
						<tr class="hover">
							<td>
								<div class="flex items-center gap-2">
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
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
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
												d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
											/>
										</svg>
									{/if}
									<span class="font-medium">{layer.name}</span>
								</div>
							</td>
							<td>
								<code class="rounded bg-base-200 px-2 py-1 text-xs">
									{layer.geometryType}
								</code>
							</td>
							<td class="text-sm">{layer.tenantName}</td>
							<td>
								{#if layer.isPublic}
									<span class="badge badge-sm badge-success">Public</span>
								{:else}
									<span class="badge badge-ghost badge-sm">Private</span>
								{/if}
							</td>
							<td>
								{#if layer.isPublished}
									<span class="badge gap-1 badge-sm badge-info">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="h-3 w-3"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M5 13l4 4L19 7"
											/>
										</svg>
										Published
									</span>
								{:else}
									<span class="badge badge-sm badge-warning">Not Published</span>
								{/if}
							</td>
							<td class="text-sm text-base-content/60">{layer.createdAt}</td>
							<td>
								<div class="flex gap-1">
									<a href="/admin/layers/{layer.id}" class="btn btn-ghost btn-xs">View</a>
									<a href="/admin/layers/{layer.id}/edit" class="btn btn-ghost btn-xs">Edit</a>
								</div>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="7" class="text-center py-8 text-base-content/60">
								No layers found. Create your first layer to get started.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>
