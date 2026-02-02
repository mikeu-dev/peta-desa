<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	let { data, form }: { data: PageServerData; form: any } = $props();
</script>

<svelte:head>
	<title>{data.layer.name} - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/admin">Dashboard</a></li>
			<li><a href="/admin/layers">Layers</a></li>
			<li>{data.layer.name}</li>
		</ul>
	</div>

	<!-- Header -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div class="flex items-center gap-3">
			<span class="text-4xl">
				{#if data.layer.geometryType === 'POINT'}📍
				{:else if data.layer.geometryType === 'LINESTRING'}〰️
				{:else}🔷{/if}
			</span>
			<div>
				<h1 class="text-3xl font-bold">{data.layer.name}</h1>
				<p class="text-base-content/60">
					<code class="text-sm">{data.layer.slug}</code>
					<span class="ml-2 badge badge-ghost badge-sm">{data.layer.geometryType}</span>
				</p>
			</div>
		</div>
		<a href="/admin/layers/{data.layer.id}/edit" class="btn btn-ghost btn-sm"> ✏️ Edit Layer </a>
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

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
		<!-- Layer Information -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title text-base">📋 Layer Information</h2>
				<div class="mt-2 space-y-3">
					<div>
						<p class="text-xs text-base-content/60 uppercase">Tenant</p>
						<p class="font-medium">{data.layer.tenantName || 'Unknown'}</p>
					</div>
					<div>
						<p class="text-xs text-base-content/60 uppercase">SRID</p>
						<p class="font-medium">EPSG:{data.layer.srid}</p>
					</div>
					<div>
						<p class="text-xs text-base-content/60 uppercase">Public</p>
						{#if data.layer.isPublic}
							<span class="badge badge-sm badge-success">✓ Yes</span>
						{:else}
							<span class="badge badge-ghost badge-sm">No</span>
						{/if}
					</div>
					<div>
						<p class="text-xs text-base-content/60 uppercase">Versioned</p>
						{#if data.layer.isVersioned}
							<span class="badge badge-sm badge-success">✓ Yes</span>
						{:else}
							<span class="badge badge-ghost badge-sm">No</span>
						{/if}
					</div>
					<div>
						<p class="text-xs text-base-content/60 uppercase">Created</p>
						<p class="font-medium">{data.layer.createdAt}</p>
					</div>
				</div>
			</div>
		</div>

		<!-- GeoServer Status -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title text-base">🗺️ GeoServer Status</h2>

				{#if data.geoserverStatus.published}
					<div class="mt-2 alert alert-success">
						<span>✓ Published to GeoServer</span>
					</div>

					<div class="mt-4 space-y-2">
						<div>
							<p class="text-xs text-base-content/60 uppercase">WMS URL</p>
							<code class="mt-1 block rounded bg-base-200 p-2 text-xs break-all">
								{data.geoserverStatus.wmsUrl}
							</code>
						</div>
						<div>
							<p class="text-xs text-base-content/60 uppercase">WFS URL</p>
							<code class="mt-1 block rounded bg-base-200 p-2 text-xs break-all">
								{data.geoserverStatus.wfsUrl}
							</code>
						</div>
					</div>

					<form method="post" action="?/unpublish" use:enhance class="mt-4">
						<button type="submit" class="btn w-full btn-outline btn-sm btn-error">
							Unpublish from GeoServer
						</button>
					</form>
				{:else}
					<div class="mt-2 alert alert-warning">
						<span>⚠️ Not Published</span>
					</div>

					<p class="mt-2 text-sm text-base-content/60">
						Layer is not available on GeoServer. Publish it to make it accessible via WMS/WFS.
					</p>

					<form method="post" action="?/publish" use:enhance class="mt-4">
						<button type="submit" class="btn w-full btn-primary"> 🚀 Publish to GeoServer </button>
					</form>
				{/if}
			</div>
		</div>

		<!-- Features -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title text-base">📊 Features</h2>

				<div class="mt-2 stat p-0">
					<div class="stat-value text-primary">{data.featureCount}</div>
					<div class="stat-desc">Total features in this layer</div>
				</div>

				<div class="mt-4 flex gap-2">
					<a href="/admin/layers/{data.layer.id}/features" class="btn flex-1 btn-ghost btn-sm">
						View Features
					</a>
					<a href="/admin/layers/{data.layer.id}/import" class="btn flex-1 btn-ghost btn-sm">
						Import Data
					</a>
				</div>
			</div>
		</div>
	</div>
</div>
