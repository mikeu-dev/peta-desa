<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	let { data, form }: { data: PageServerData; form: any } = $props();
</script>

<svelte:head>
	<title>Create User - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/admin">Dashboard</a></li>
			<li><a href="/admin/users">Users</a></li>
			<li>Create</li>
		</ul>
	</div>

	<div>
		<h1 class="text-3xl font-bold">Create New User</h1>
		<p class="text-base-content/60">Add a new system user</p>
	</div>

	{#if form?.message}
		<div class="alert alert-error">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-6 w-6 shrink-0 stroke-current"
				fill="none"
				viewBox="0 0 24 24"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
				/>
			</svg>
			<span>{form.message}</span>
		</div>
	{/if}

	<div class="card max-w-2xl bg-base-100 shadow-sm">
		<div class="card-body">
			<form method="post" use:enhance class="space-y-4">
				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="name">
							<span class="label-text">Name *</span>
						</label>
						<input
							type="text"
							id="name"
							name="name"
							placeholder="John Doe"
							class="input-bordered input"
							required
							value={form?.data?.name ?? ''}
						/>
					</div>

					<div class="form-control">
						<label class="label" for="email">
							<span class="label-text">Email *</span>
						</label>
						<input
							type="email"
							id="email"
							name="email"
							placeholder="john@example.com"
							class="input-bordered input"
							required
							value={form?.data?.email ?? ''}
						/>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="password">
							<span class="label-text">Password *</span>
						</label>
						<input
							type="password"
							id="password"
							name="password"
							placeholder="••••••••"
							class="input-bordered input"
							required
							minlength="6"
						/>
					</div>

					<div class="form-control">
						<label class="label" for="confirmPassword">
							<span class="label-text">Confirm Password *</span>
						</label>
						<input
							type="password"
							id="confirmPassword"
							name="confirmPassword"
							placeholder="••••••••"
							class="input-bordered input"
							required
						/>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="tenantId">
							<span class="label-text">Tenant</span>
						</label>
						<select id="tenantId" name="tenantId" class="select-bordered select">
							<option value="">Global (No Tenant)</option>
							{#each data.tenants as tenant}
								<option value={tenant.id}>{tenant.name}</option>
							{/each}
						</select>
					</div>

					<div class="form-control">
						<label class="label" for="status">
							<span class="label-text">Status</span>
						</label>
						<select id="status" name="status" class="select-bordered select">
							<option value="active">Active</option>
							<option value="inactive">Inactive</option>
							<option value="suspended">Suspended</option>
						</select>
					</div>
				</div>

				<div class="divider"></div>

				<div class="flex justify-end gap-3">
					<a href="/admin/users" class="btn btn-ghost">Cancel</a>
					<button type="submit" class="btn btn-primary">Create User</button>
				</div>
			</form>
		</div>
	</div>
</div>
