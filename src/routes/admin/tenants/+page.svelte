<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<svelte:head>
	<title>Tenants - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-3xl font-bold">Tenants</h1>
			<p class="text-base-content/60">Manage tenant organizations</p>
		</div>
		<a href="/admin/tenants/create" class="btn gap-2 btn-primary">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			New Tenant
		</a>
	</div>

	<div class="card bg-base-100 shadow-sm">
		<div class="overflow-x-auto">
			<table class="table">
				<thead>
					<tr>
						<th>Name</th>
						<th>Slug</th>
						<th>Domain</th>
						<th>Status</th>
						<th>Created</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.tenants as tenant}
						<tr class="hover">
							<td class="font-medium">{tenant.name}</td>
							<td><code class="text-sm">{tenant.slug}</code></td>
							<td>{tenant.domain || '-'}</td>
							<td>
								{#if tenant.status === 'active'}
									<span class="badge badge-sm badge-success">Active</span>
								{:else if tenant.status === 'suspended'}
									<span class="badge badge-sm badge-warning">Suspended</span>
								{:else}
									<span class="badge badge-ghost badge-sm">{tenant.status}</span>
								{/if}
							</td>
							<td class="text-sm text-base-content/60">{tenant.createdAt}</td>
							<td>
								<div class="flex gap-1">
									<a href="/admin/tenants/{tenant.id}" class="btn btn-ghost btn-xs">View</a>
									<a href="/admin/tenants/{tenant.id}/edit" class="btn btn-ghost btn-xs">Edit</a>
								</div>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="6" class="text-center py-8 text-base-content/60">
								No tenants found. Create your first tenant to get started.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>
