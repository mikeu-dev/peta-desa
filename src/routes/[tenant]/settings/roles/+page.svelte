<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data, form } = $props();

	let isAdding = $state(false);
	let editingRole = $state<any>(null);
	let deleteRoleId = $state<string | null>(null);

	const tenant = $derived(data.tenant);
	const roles = $derived(data.roles || []);
	const allPermissions = $derived(data.allPermissions || []);

	function openEdit(role: any) {
		editingRole = { ...role };
	}

	function closeModals() {
		isAdding = false;
		editingRole = null;
		deleteRoleId = null;
	}
</script>

<svelte:head>
	<title>Roles & Permissions - {tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold">Roles & Permissions</h1>
			<p class="text-base-content/60">Manage user roles and their associated permissions</p>
		</div>
		<button class="btn btn-primary" onclick={() => (isAdding = true)}>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-4 w-4"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			Add Role
		</button>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			<span>{form.message}</span>
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		{#each roles as role}
			{#if role}
				<div class="card border border-base-200 bg-base-100 shadow-sm">
					<div class="card-body">
						<div class="flex items-start justify-between">
							<div>
								<h3 class="flex items-center gap-2 text-lg font-bold">
									{role.name}
									{#if role.isSystem}
										<div class="badge badge-ghost badge-sm">System</div>
									{/if}
								</h3>
								<p class="mt-1 text-xs tracking-wider text-base-content/60 uppercase">
									{role.permissions?.length || 0} Permissions
								</p>
							</div>
							<div class="dropdown dropdown-end">
								<button
									type="button"
									class="btn btn-circle btn-ghost btn-sm"
									aria-label="Role Actions"
								>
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
											d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
										/>
									</svg>
								</button>
								<ul
									class="dropdown-content menu z-[10] w-52 rounded-box border border-base-200 bg-base-100 p-2 shadow"
								>
									<li>
										<button onclick={() => openEdit(role)}>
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
													d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
												/>
											</svg>
											Edit Role
										</button>
									</li>
									{#if !role.isSystem}
										<li>
											<button class="text-error" onclick={() => (deleteRoleId = role.id)}>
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
														d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
													/>
												</svg>
												Delete Role
											</button>
										</li>
									{/if}
								</ul>
							</div>
						</div>

						<div class="mt-4 flex flex-wrap gap-1">
							{#each (role.permissions || []).slice(0, 5) as perm}
								<div class="badge badge-outline badge-sm">{perm}</div>
							{/each}
							{#if (role.permissions || []).length > 5}
								<div class="badge badge-outline badge-sm text-base-content/50">
									+{role.permissions.length - 5} more
								</div>
							{/if}
						</div>
					</div>
				</div>
			{/if}
		{/each}
	</div>
</div>

<!-- Add Role Modal -->
{#if isAdding}
	<div class="modal-open modal">
		<div class="modal-box max-w-2xl">
			<h3 class="text-lg font-bold">Create New Role</h3>
			<form
				method="post"
				action="?/create"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							isAdding = false;
						}
					};
				}}
			>
				<div class="form-control mt-4">
					<label class="label" for="name">
						<span class="label-text">Role Name</span>
					</label>
					<input
						type="text"
						name="name"
						id="name"
						class="input-bordered input"
						placeholder="e.g. Map Editor"
						required
					/>
				</div>

				<div class="mt-6">
					<h4 class="mb-3 font-medium">Permissions</h4>
					<div class="grid max-h-60 grid-cols-1 gap-3 overflow-y-auto p-1 sm:grid-cols-2">
						{#each allPermissions as perm}
							<label
								class="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-base-200"
							>
								<input
									type="checkbox"
									name="permissions"
									value={perm.code}
									class="checkbox checkbox-sm checkbox-primary"
								/>
								<div>
									<p class="text-sm font-medium">{perm.code}</p>
									<p class="text-xs text-base-content/60">{perm.description}</p>
								</div>
							</label>
						{/each}
					</div>
				</div>

				<div class="modal-action">
					<button type="button" class="btn" onclick={closeModals}>Cancel</button>
					<button type="submit" class="btn btn-primary">Create Role</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Edit Role Modal -->
{#if editingRole}
	<div class="modal-open modal">
		<div class="modal-box max-w-2xl">
			<h3 class="text-lg font-bold">Edit Role: {editingRole.name}</h3>
			<form
				method="post"
				action="?/update"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') {
							editingRole = null;
						}
					};
				}}
			>
				<input type="hidden" name="roleId" value={editingRole.id} />
				<div class="form-control mt-4">
					<label class="label" for="edit-name">
						<span class="label-text">Role Name</span>
					</label>
					<input
						type="text"
						name="name"
						id="edit-name"
						class="input-bordered input"
						bind:value={editingRole.name}
						disabled={editingRole.isSystem}
						required
					/>
				</div>

				<div class="mt-6">
					<h4 class="mb-3 font-medium">Permissions</h4>
					<div class="grid max-h-60 grid-cols-1 gap-3 overflow-y-auto p-1 sm:grid-cols-2">
						{#each allPermissions as perm}
							<label
								class="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-base-200"
							>
								<input
									type="checkbox"
									name="permissions"
									value={perm.code}
									class="checkbox checkbox-sm checkbox-primary"
									checked={(editingRole.permissions || []).includes(perm.code)}
								/>
								<div>
									<p class="text-sm font-medium">{perm.code}</p>
									<p class="text-xs text-base-content/60">{perm.description}</p>
								</div>
							</label>
						{/each}
					</div>
				</div>

				<div class="modal-action">
					<button type="button" class="btn" onclick={closeModals}>Cancel</button>
					<button type="submit" class="btn btn-primary">Save Changes</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Delete Confirmation -->
{#if deleteRoleId}
	<div class="modal-open modal">
		<div class="modal-box">
			<h3 class="text-lg font-bold">Are you sure?</h3>
			<p class="py-4 text-base-content/60">
				This will permanently delete this role. Users assigned to this role will lose its
				permissions.
			</p>
			<div class="modal-action">
				<form
					method="post"
					action="?/delete"
					use:enhance={() => {
						return async ({ result }) => {
							if (result.type === 'success') {
								deleteRoleId = null;
							}
						};
					}}
				>
					<input type="hidden" name="roleId" value={deleteRoleId} />
					<button type="button" class="btn" onclick={closeModals}>Cancel</button>
					<button type="submit" class="btn btn-error">Delete</button>
				</form>
			</div>
		</div>
	</div>
{/if}
