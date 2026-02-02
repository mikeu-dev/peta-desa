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
			<div class="rounded-lg bg-primary/10 p-3">
				{#if data.layer.geometryType === 'POINT' || data.layer.geometryType === 'MULTIPOINT'}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-8 w-8 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
						/>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
						/>
					</svg>
				{:else if data.layer.geometryType === 'LINESTRING' || data.layer.geometryType === 'MULTILINESTRING'}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-8 w-8 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
						/>
					</svg>
				{:else}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-8 w-8 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
						/>
					</svg>
				{/if}
			</div>
			<div>
				<h1 class="text-3xl font-bold">{data.layer.name}</h1>
				<p class="text-base-content/60">
					<code class="text-sm">{data.layer.slug}</code>
					<span class="ml-2 badge badge-ghost badge-sm">{data.layer.geometryType}</span>
				</p>
			</div>
		</div>
		<a href="/admin/layers/{data.layer.id}/edit" class="btn gap-2 btn-ghost btn-sm">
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
			Edit Layer
		</a>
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
				<h2 class="card-title gap-2 text-base">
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
							d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
						/>
					</svg>
					Layer Information
				</h2>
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
							<span class="badge gap-1 badge-sm badge-success">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-3 w-3"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
								Yes
							</span>
						{:else}
							<span class="badge badge-ghost badge-sm">No</span>
						{/if}
					</div>
					<div>
						<p class="text-xs text-base-content/60 uppercase">Versioned</p>
						{#if data.layer.isVersioned}
							<span class="badge gap-1 badge-sm badge-success">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-3 w-3"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
								Yes
							</span>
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
				<h2 class="card-title gap-2 text-base">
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
							d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
						/>
					</svg>
					GeoServer Status
				</h2>

				{#if data.geoserverStatus.published}
					<div class="mt-2 alert alert-success">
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
								d="M5 13l4 4L19 7"
							/>
						</svg>
						<span>Published to GeoServer</span>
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
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
						<span>Not Published</span>
					</div>

					<p class="mt-2 text-sm text-base-content/60">
						Layer is not available on GeoServer. Publish it to make it accessible via WMS/WFS.
					</p>

					<form method="post" action="?/publish" use:enhance class="mt-4">
						<button type="submit" class="btn w-full gap-2 btn-primary">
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
									d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
								/>
							</svg>
							Publish to GeoServer
						</button>
					</form>
				{/if}
			</div>
		</div>

		<!-- Features -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2 text-base">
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
							d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
						/>
					</svg>
					Features
				</h2>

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
