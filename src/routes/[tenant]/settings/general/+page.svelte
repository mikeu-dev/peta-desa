<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data, form }: { data: PageData; form: any } = $props();
</script>

<svelte:head>
	<title>General Settings - {data.tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/{data.tenant.slug}">Dashboard</a></li>
			<li><a href="/{data.tenant.slug}/settings">Settings</a></li>
			<li>General</li>
		</ul>
	</div>

	<div>
		<h1 class="text-3xl font-bold">General Settings</h1>
		<p class="text-base-content/60">Manage organization details and branding</p>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			{#if form.success}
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
						d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			{:else}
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
			{/if}
			<span>{form.message}</span>
		</div>
	{/if}

	<!-- Organization Info -->
	<form method="post" action="?/update" use:enhance class="card bg-base-100 shadow-sm">
		<div class="card-body">
			<h2 class="card-title gap-2">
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
						d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
					/>
				</svg>
				Organization
			</h2>

			<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="form-control">
					<label class="label" for="name">
						<span class="label-text">Organization Name *</span>
					</label>
					<input
						type="text"
						id="name"
						name="name"
						class="input-bordered input"
						value={data.tenantDetails.name}
						required
						minlength="3"
					/>
				</div>

				<div class="form-control">
					<label class="label" for="slug">
						<span class="label-text">URL Slug</span>
					</label>
					<input
						type="text"
						id="slug"
						name="slug"
						class="input-bordered input"
						value={data.tenantDetails.slug}
						disabled
					/>
					<label class="label">
						<span class="label-text-alt text-base-content/60">Cannot be changed</span>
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
						class="input-bordered input"
						value={data.tenantDetails.domain || ''}
						placeholder="maps.example.com"
					/>
					<label class="label">
						<span class="label-text-alt text-base-content/60">Optional custom domain</span>
					</label>
				</div>

				<div class="form-control">
					<label class="label" for="logoUrl">
						<span class="label-text">Logo URL</span>
					</label>
					<input
						type="url"
						id="logoUrl"
						name="logoUrl"
						class="input-bordered input"
						value={data.tenantDetails.logoUrl || ''}
						placeholder="https://example.com/logo.png"
					/>
				</div>
			</div>

			<!-- Branding -->
			<div class="divider"></div>
			<h3 class="font-bold">Branding</h3>

			<div class="form-control max-w-xs">
				<label class="label" for="primaryColor">
					<span class="label-text">Primary Color</span>
				</label>
				<div class="flex gap-2">
					<input
						type="color"
						id="primaryColor"
						name="primaryColor"
						class="h-10 w-12 cursor-pointer rounded"
						value={data.tenantDetails.primaryColor || '#570df8'}
					/>
					<input
						type="text"
						class="input-bordered input flex-1"
						value={data.tenantDetails.primaryColor || '#570df8'}
						readonly
					/>
				</div>
			</div>

			<div class="mt-6 card-actions justify-end">
				<button type="submit" class="btn btn-primary">Save Changes</button>
			</div>
		</div>
	</form>

	<!-- Map Defaults -->
	<form method="post" action="?/updateMap" use:enhance class="card bg-base-100 shadow-sm">
		<div class="card-body">
			<h2 class="card-title gap-2">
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
						d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
					/>
				</svg>
				Default Map View
			</h2>

			<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
				<div class="form-control">
					<label class="label" for="centerLng">
						<span class="label-text">Center Longitude</span>
					</label>
					<input
						type="number"
						step="0.0001"
						id="centerLng"
						name="centerLng"
						class="input-bordered input"
						value={data.tenantDetails.defaultCenter?.[0] || 110.4203}
					/>
				</div>

				<div class="form-control">
					<label class="label" for="centerLat">
						<span class="label-text">Center Latitude</span>
					</label>
					<input
						type="number"
						step="0.0001"
						id="centerLat"
						name="centerLat"
						class="input-bordered input"
						value={data.tenantDetails.defaultCenter?.[1] || -7.0051}
					/>
				</div>

				<div class="form-control">
					<label class="label" for="zoom">
						<span class="label-text">Default Zoom</span>
					</label>
					<input
						type="number"
						min="1"
						max="20"
						id="zoom"
						name="zoom"
						class="input-bordered input"
						value={data.tenantDetails.defaultZoom || 12}
					/>
				</div>
			</div>

			<div class="mt-6 card-actions justify-end">
				<button type="submit" class="btn btn-primary">Save Map Settings</button>
			</div>
		</div>
	</form>
</div>
