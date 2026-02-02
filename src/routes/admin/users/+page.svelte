<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<svelte:head>
	<title>Users - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-3xl font-bold">Users</h1>
			<p class="text-base-content/60">Manage system users</p>
		</div>
		<a href="/admin/users/create" class="btn gap-2 btn-primary">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			New User
		</a>
	</div>

	<div class="card bg-base-100 shadow-sm">
		<div class="overflow-x-auto">
			<table class="table">
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Tenant</th>
						<th>Status</th>
						<th>Last Login</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.users as user}
						<tr class="hover">
							<td>
								<div class="flex items-center gap-3">
									<div class="placeholder avatar">
										<div class="w-8 rounded-full bg-neutral text-neutral-content">
											<span class="text-xs">{user.name?.charAt(0) || '?'}</span>
										</div>
									</div>
									<span class="font-medium">{user.name}</span>
								</div>
							</td>
							<td class="text-sm">{user.email}</td>
							<td>
								{#if user.tenantName}
									{user.tenantName}
								{:else}
									<span class="badge badge-ghost badge-sm">Global</span>
								{/if}
							</td>
							<td>
								{#if user.status === 'active'}
									<span class="badge badge-sm badge-success">Active</span>
								{:else if user.status === 'inactive'}
									<span class="badge badge-sm badge-warning">Inactive</span>
								{:else}
									<span class="badge badge-sm badge-error">{user.status}</span>
								{/if}
							</td>
							<td class="text-sm text-base-content/60">{user.lastLogin || 'Never'}</td>
							<td>
								<div class="flex gap-1">
									<a href="/admin/users/{user.id}" class="btn btn-ghost btn-xs">View</a>
									<a href="/admin/users/{user.id}/edit" class="btn btn-ghost btn-xs">Edit</a>
								</div>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="6" class="text-center py-8 text-base-content/60"> No users found. </td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>
