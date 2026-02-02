<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>GeoServer Settings - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<a href="/admin/settings" class="btn btn-circle btn-ghost btn-sm" aria-label="Back to Settings">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		<div>
			<h1 class="text-2xl font-bold">GeoServer</h1>
			<p class="text-sm text-base-content/60">Manage GeoServer instance connection</p>
		</div>
	</div>

	<div class="card border border-base-200 bg-base-100 shadow-sm lg:w-2/3">
		<div class="card-body">
			<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">Connection Details</h2>

			<div class="mb-4 alert alert-info shadow-sm">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					class="h-6 w-6 shrink-0 stroke-current"
					><path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					></path></svg
				>
				<div class="text-sm">
					Configure the robust GeoServer instance that powers the map tiles and feature WFS
					services.
				</div>
			</div>

			<div class="form-control">
				<label class="label" for="geoserver_url">
					<span class="label-text font-bold">GeoServer URL</span>
				</label>
				<input
					type="text"
					id="geoserver_url"
					placeholder="http://localhost:8080/geoserver"
					class="input-bordered input font-mono"
				/>
			</div>

			<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="form-control">
					<label class="label" for="geoserver_user">
						<span class="label-text font-bold">Username</span>
					</label>
					<input type="text" id="geoserver_user" placeholder="admin" class="input-bordered input" />
				</div>
				<div class="form-control">
					<label class="label" for="geoserver_pass">
						<span class="label-text font-bold">Password</span>
					</label>
					<input
						type="password"
						id="geoserver_pass"
						placeholder="••••••••"
						class="input-bordered input"
					/>
				</div>
			</div>

			<div class="mt-6 card-actions justify-end">
				<button class="btn btn-primary"> Verify Connection </button>
			</div>
		</div>
	</div>
</div>
