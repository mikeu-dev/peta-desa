<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data, form } = $props();

	let selectedUser = $state<any>(null);
	let isEditingRoles = $state(false);

	const tenant = $derived(data.tenant);
	const users = $derived(data.users || []);
	const allRoles = $derived(data.allRoles || []);
	const invitations = $derived(data.invitations || []);

	let isInviting = $state(false);
	let inviteForm = $state({ email: '', roleId: '' });
	let inviteResult = $state<any>(null);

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
		<button class="btn btn-primary" onclick={() => (isInviting = true)}>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-4 w-4"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			Invite Staff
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
									<div class="divider my-0"></div>
									<li>
										<form
											method="post"
											action="?/removeUser"
											use:enhance={({ cancel }) => {
												if (
													!confirm(
														`Hapus ${user.name} dari tim? Berkas dan data miliknya akan tetap ada, namun ia tidak akan bisa lagi mengakses portal ini.`
													)
												)
													cancel();
											}}
										>
											<input type="hidden" name="userId" value={user.id} />
											<button class="text-error">Remove from Team</button>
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

	{#if invitations.length > 0}
		<div class="space-y-4">
			<h2 class="text-lg font-bold">Pending Invitations</h2>
			<div class="overflow-x-auto rounded-box border border-base-200 bg-base-100 shadow-sm">
				<table class="table table-zebra">
					<thead>
						<tr>
							<th>Email</th>
							<th>Role</th>
							<th>Expires</th>
							<th>Link (Demo Only)</th>
							<th class="text-right">Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each invitations as inv}
							<tr>
								<td class="font-medium">{inv.email}</td>
								<td>
									<div class="badge badge-ghost badge-sm">
										{allRoles.find((r) => r.id === inv.roleId)?.name || 'Unknown'}
									</div>
								</td>
								<td class="text-sm opacity-60">
									{new Date(inv.expiresAt).toLocaleDateString()}
								</td>
								<td>
									<button
										class="btn text-primary btn-ghost btn-xs"
										onclick={() => {
											const url = `${window.location.origin}/invite/${inv.token}`;
											navigator.clipboard.writeText(url);
											alert('Link copied to clipboard');
										}}
									>
										Copy Link
									</button>
								</td>
								<td class="text-right">
									<button class="btn text-error btn-ghost btn-xs">Revoke</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}
</div>

<!-- Invite User Modal -->
{#if isInviting}
	<div class="modal-open modal">
		<div class="modal-box max-w-sm">
			<h3 class="text-lg font-bold">Invite New Member</h3>

			{#if form?.success && form?.inviteUrl}
				<div class="mt-4 alert alert-success">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 shrink-0 stroke-current"
						fill="none"
						viewBox="0 0 24 24"
						><path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
						/></svg
					>
					<div>
						<h3 class="font-bold">Undangan Terkirim!</h3>
						<div class="text-xs">Link berikut dapat dikirimkan ke calon anggota:</div>
					</div>
				</div>
				<div class="mt-4 rounded-lg bg-base-200 p-3 font-mono text-xs break-all">
					{form.inviteUrl}
				</div>
				<div class="modal-action">
					<button
						class="btn btn-primary"
						onclick={() => {
							isInviting = false;
							window.location.reload();
						}}>Done</button
					>
				</div>
			{:else}
				<form method="post" action="?/invite" use:enhance class="mt-4 space-y-4">
					<div class="form-control">
						<label class="label" for="email">
							<span class="label-text font-medium">Email Address</span>
						</label>
						<input
							type="email"
							id="email"
							name="email"
							placeholder="staff@organization.com"
							class="input-bordered input w-full"
							required
						/>
					</div>

					<div class="form-control">
						<label class="label" for="roleId">
							<span class="label-text font-medium">Assign Role</span>
						</label>
						<select id="roleId" name="roleId" class="select-bordered select w-full" required>
							<option value="" disabled selected>Select a role...</option>
							{#each allRoles as role}
								<option value={role.id}>{role.name}</option>
							{/each}
						</select>
					</div>

					{#if form?.message && !form.success}
						<div class="alert text-sm alert-error">
							<span>{form.message}</span>
						</div>
					{/if}

					<div class="modal-action">
						<button type="button" class="btn" onclick={() => (isInviting = false)}>Cancel</button>
						<button type="submit" class="btn btn-primary">Send Invitation</button>
					</div>
				</form>
			{/if}
		</div>
	</div>
{/if}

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
