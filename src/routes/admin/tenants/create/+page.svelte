<script lang="ts">
	import { enhance } from '$app/forms';

	let { form }: { form: any } = $props();
</script>

<svelte:head>
	<title>Create Tenant - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/admin">Dashboard</a></li>
			<li><a href="/admin/tenants">Tenants</a></li>
			<li>Create</li>
		</ul>
	</div>

	<div>
		<h1 class="text-3xl font-bold">Create New Tenant</h1>
		<p class="text-base-content/60">Add a new tenant organization</p>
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
				<div class="form-control">
					<label class="label" for="name">
						<span class="label-text">Tenant Name *</span>
					</label>
					<input
						type="text"
						id="name"
						name="name"
						placeholder="Desa Contoh"
						class="input-bordered input"
						required
						value={form?.data?.name ?? ''}
					/>
				</div>

				<div class="form-control">
					<label class="label" for="slug">
						<span class="label-text">Slug *</span>
					</label>
					<input
						type="text"
						id="slug"
						name="slug"
						placeholder="desa-contoh"
						class="input-bordered input"
						required
						pattern="[a-z0-9-]+"
						value={form?.data?.slug ?? ''}
					/>
					<label class="label">
						<span class="label-text-alt text-base-content/60"
							>URL-friendly identifier (lowercase, no spaces)</span
						>
					</label>
				</div>

				<div class="form-control">
					<label class="label" for="domain">
						<span class="label-text">Custom Domain</span>
					</label>
					<input
						type="text"
						id="domain"
						name="domain"
						placeholder="desa-contoh.example.com"
						class="input-bordered input"
						value={form?.data?.domain ?? ''}
					/>
					<label class="label">
						<span class="label-text-alt text-base-content/60"
							>Optional custom domain for this tenant</span
						>
					</label>
				</div>

				<div class="form-control">
					<label class="label" for="status">
						<span class="label-text">Status</span>
					</label>
					<select id="status" name="status" class="select-bordered select">
						<option value="active">Active</option>
						<option value="suspended">Suspended</option>
						<option value="archived">Archived</option>
					</select>
				</div>

				<div class="divider"></div>

				<div class="flex justify-end gap-3">
					<a href="/admin/tenants" class="btn btn-ghost">Cancel</a>
					<button type="submit" class="btn btn-primary">Create Tenant</button>
				</div>
			</form>
		</div>
	</div>
</div>
