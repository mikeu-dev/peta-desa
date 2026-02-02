<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
	let mapContainer: HTMLDivElement;
	let mapInstance: any = null;

	onMount(() => {
		// Dynamic import OpenLayers (browser only)
		(async () => {
			const { default: Map } = await import('ol/Map');
			const { default: View } = await import('ol/View');
			const { default: TileLayer } = await import('ol/layer/Tile');
			const { default: ImageLayer } = await import('ol/layer/Image');
			const { default: OSM } = await import('ol/source/OSM');
			const { default: ImageWMS } = await import('ol/source/ImageWMS');
			const { fromLonLat } = await import('ol/proj');

			// Base map layer
			const baseLayer = new TileLayer({
				source: new OSM()
			});

			// Create WMS layers from published layers
			const wmsLayers = data.layers
				.filter((l) => l.wmsUrl)
				.map(
					(layer) =>
						new ImageLayer({
							source: new ImageWMS({
								url: layer.wmsUrl!,
								params: { LAYERS: layer.layerName, TILED: true },
								serverType: 'geoserver'
							}),
							visible: true
						})
				);

			// Initialize map
			mapInstance = new Map({
				target: mapContainer,
				layers: [baseLayer, ...wmsLayers],
				view: new View({
					center: fromLonLat([117.0, -2.5]), // Indonesia center
					zoom: 5
				})
			});
		})();

		return () => {
			if (mapInstance) {
				mapInstance.setTarget(undefined);
			}
		};
	});

	let layerVisibility = $state<Record<string, boolean>>({});

	function toggleLayer(layerId: string) {
		layerVisibility[layerId] = !layerVisibility[layerId];
	}
</script>

<svelte:head>
	<title>Peta Desa - Public Map</title>
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@v8.2.0/ol.css" />
</svelte:head>

<div class="drawer h-screen lg:drawer-open">
	<input id="map-drawer" type="checkbox" class="drawer-toggle" />

	<!-- Map Container -->
	<div class="drawer-content flex flex-col">
		<!-- Mobile navbar -->
		<div class="navbar bg-base-100 shadow-sm lg:hidden">
			<div class="flex-none">
				<label for="map-drawer" class="drawer-button btn btn-square btn-ghost">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						class="inline-block h-5 w-5 stroke-current"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					</svg>
				</label>
			</div>
			<div class="flex-1">
				<span class="text-xl font-bold">Peta Desa</span>
			</div>
		</div>

		<!-- Map -->
		<div class="flex-1" bind:this={mapContainer}></div>
	</div>

	<!-- Sidebar -->
	<div class="drawer-side z-40">
		<label for="map-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
		<aside class="flex min-h-screen w-72 flex-col border-r border-base-300 bg-base-100">
			<!-- Header -->
			<div class="border-b border-base-300 p-6">
				<div class="flex items-center gap-3">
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
							d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
						/>
					</svg>
					<div>
						<h1 class="text-xl font-bold">Peta Desa</h1>
						<p class="text-xs text-base-content/60">Interactive Village Map</p>
					</div>
				</div>
			</div>

			<!-- Layers Panel -->
			<div class="flex-1 overflow-y-auto p-4">
				<h2
					class="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-base-content/60 uppercase"
				>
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
							d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
						/>
					</svg>
					Layers
				</h2>

				{#if data.layers.length === 0}
					<p class="text-sm text-base-content/60">No public layers available</p>
				{:else}
					<div class="space-y-1">
						{#each data.layers as layer}
							<label
								class="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-base-200"
							>
								<input
									type="checkbox"
									class="checkbox checkbox-sm checkbox-primary"
									checked={layerVisibility[layer.id] !== false}
									onchange={() => toggleLayer(layer.id)}
								/>
								{#if layer.geometryType === 'POINT' || layer.geometryType === 'MULTIPOINT'}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-4 w-4 text-info"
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
									</svg>
								{:else if layer.geometryType === 'LINESTRING' || layer.geometryType === 'MULTILINESTRING'}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-4 w-4 text-warning"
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
										class="h-4 w-4 text-primary"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z"
										/>
									</svg>
								{/if}
								<span class="text-sm">{layer.name}</span>
							</label>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Footer -->
			<div class="border-t border-base-300 p-4">
				<a href="/admin" class="btn w-full gap-2 btn-ghost btn-sm">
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
							d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
						/>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
						/>
					</svg>
					Admin Panel
				</a>
			</div>
		</aside>
	</div>
</div>

<style>
	:global(.ol-control button) {
		background: oklch(var(--b1)) !important;
		color: oklch(var(--bc)) !important;
	}

	:global(.ol-control button:hover) {
		background: oklch(var(--b2)) !important;
	}
</style>
