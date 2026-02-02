<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data, form } = $props();

	let selectedUser = $state<any>(null);
	let isEditingRoles = $state(false);

	const tenant = $derived(data.tenant);
	const users = $derived(data.users || []);
	const allRoles = $derived(data.allRoles || []);

	function openRoleEdit(user: any) {
		selectedUser = { ...user, roleIds: user.roles.map((r: any) => r.id) };
		isEditingRoles = true;
	}

	function closeModals() {
		selectedUser = null;
		isEditingRoles = false;
	}
</script>

<svelte:head>
	<title>Users & Team - {tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold">Users & Team</h1>
			<p class="text-base-content/60">Manage your team members and their access levels</p>
		</div>
		<button class="btn btn-primary" disabled>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-4 w-4"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			Invite User
		</button>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			<span>{form.message}</span>
		</div>
	{/if}

	<div class="overflow-x-auto rounded-box border border-base-200 bg-base-100 shadow-sm">
		<table class="table table-zebra">
			<thead>
				<tr>
					<th>Name</th>
					<th>Roles</th>
					<th>Status</th>
					<th>Joined</th>
					<th class="text-right">Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each users as user}
					<tr>
						<td>
							<div class="flex items-center gap-3">
								<div class="placeholder avatar">
									<div class="w-8 rounded-full bg-neutral text-neutral-content">
										<span>{user.name.charAt(0).toUpperCase()}</span>
									</div>
								</div>
								<div>
									<div class="font-bold">{user.name}</div>
									<div class="text-sm opacity-50">{user.email}</div>
								</div>
							</div>
						</td>
						<td>
							<div class="flex flex-wrap gap-1">
								{#each user.roles as role}
									<div class="badge badge-ghost badge-sm">{role.name}</div>
								{:else}
									<span class="text-xs text-base-content/40 italic">No roles</span>
								{/each}
							</div>
						</td>
						<td>
							<div
								class="badge badge-sm"
								class:badge-success={user.status === 'active'}
								class:badge-warning={user.status !== 'active'}
							>
								{user.status}
							</div>
						</td>
						<td class="text-sm text-base-content/60">
							{new Date(user.createdAt).toLocaleDateString()}
						</td>
						<td class="text-right">
							<div class="dropdown dropdown-end">
								<div tabindex="0" role="button" class="btn btn-circle btn-ghost btn-xs">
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
											d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
										/>
									</svg>
								</div>
								<ul
									tabindex="0"
									class="dropdown-content menu z-[10] w-52 rounded-box border border-base-200 bg-base-100 p-2 shadow"
								>
									<li>
										<button onclick={() => openRoleEdit(user)}> Manage Roles </button>
									</li>
									<li>
										<form method="post" action="?/updateStatus" use:enhance>
											<input type="hidden" name="userId" value={user.id} />
											<input
												type="hidden"
												name="status"
												value={user.status === 'active' ? 'suspended' : 'active'}
											/>
											<button class={user.status === 'active' ? 'text-warning' : 'text-success'}>
												{user.status === 'active' ? 'Suspend User' : 'Activate User'}
											</button>
										</form>
									</li>
								</ul>
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<!-- Edit Roles Modal -->
{#if isEditingRoles && selectedUser}
	<div class="modal-open modal">
		<div class="modal-box">
			<h3 class="text-lg font-bold">Manage Roles: {selectedUser.name}</h3>
			<form
				method="post"
				action="?/updateRoles"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							closeModals();
						}
					};
				}}
			>
				<input type="hidden" name="userId" value={selectedUser.id} />

				<div class="space-y-4 py-4">
					<p class="text-sm text-base-content/60">
						Assign roles to this user to control their access permissions.
					</p>

					<div class="space-y-2">
						{#each allRoles as role}
							<label
								class="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-base-200"
							>
								<input
									type="checkbox"
									name="roleIds"
									value={role.id}
									class="checkbox checkbox-primary"
									checked={selectedUser.roleIds.includes(role.id)}
								/>
								<div>
									<p class="font-medium">{role.name}</p>
									{#if role.isSystem}
										<div class="badge badge-ghost badge-xs">System Role</div>
									{/if}
								</div>
							</label>
						{/each}
					</div>
				</div>

				<div class="modal-action">
					<button type="button" class="btn" onclick={closeModals}>Cancel</button>
					<button type="submit" class="btn btn-primary">Save Roles</button>
				</div>
			</form>
		</div>
	</div>
{/if}
