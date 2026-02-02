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
				<span class="text-xl font-bold">🗺️ Peta Desa</span>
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
				<h1 class="text-2xl font-bold">🗺️ Peta Desa</h1>
				<p class="text-sm text-base-content/60">Interactive Village Map</p>
			</div>

			<!-- Layers Panel -->
			<div class="flex-1 overflow-y-auto p-4">
				<h2 class="mb-3 text-xs font-semibold tracking-wider text-base-content/60 uppercase">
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
								<span class="text-lg">
									{#if layer.geometryType === 'POINT'}📍
									{:else if layer.geometryType === 'LINESTRING'}〰️
									{:else}🔷{/if}
								</span>
								<span class="text-sm">{layer.name}</span>
							</label>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Footer -->
			<div class="border-t border-base-300 p-4">
				<a href="/admin" class="btn w-full btn-ghost btn-sm"> Admin Panel → </a>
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
