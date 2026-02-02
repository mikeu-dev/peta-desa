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
		<a href="/admin/layers/create" class="btn btn-primary"> ➕ New Layer </a>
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
									<span class="text-lg">
										{#if layer.geometryType === 'POINT'}📍
										{:else if layer.geometryType === 'LINESTRING'}〰️
										{:else}🔷{/if}
									</span>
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
									<span class="badge badge-sm badge-info">✓ Published</span>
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
