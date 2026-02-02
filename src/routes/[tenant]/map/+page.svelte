<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let mapContainer: HTMLDivElement;
	let mapInstance: any = null;

	const tenant = $derived(data.tenant);
	const primaryColor = $derived(tenant.primaryColor || '#3b82f6');
	const defaultCenter = $derived(tenant.defaultCenter || [117.0, -2.5]);
	const defaultZoom = $derived(tenant.defaultZoom || 5);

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

			// Create WMS layers
			const wmsLayers = data.layers.map(
				(layer) =>
					new ImageLayer({
						source: new ImageWMS({
							url: layer.wmsUrl!,
							params: { LAYERS: layer.layerName, TILED: true },
							serverType: 'geoserver'
						}),
						properties: { id: layer.id },
						visible: true
					})
			);

			// Initialize map
			mapInstance = new Map({
				target: mapContainer,
				layers: [baseLayer, ...wmsLayers],
				view: new View({
					center: fromLonLat(defaultCenter),
					zoom: defaultZoom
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
		const visible = !(layerVisibility[layerId] !== false);
		layerVisibility[layerId] = visible;

		if (mapInstance) {
			const layers = mapInstance.getLayers().getArray();
			const layer = layers.find((l: any) => l.get('id') === layerId);
			if (layer) {
				layer.setVisible(visible);
			}
		}
	}
</script>

<svelte:head>
	<title>{tenant.name} - Interactive Map</title>
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@v8.2.0/ol.css" />
</svelte:head>

<div class="drawer h-screen lg:drawer-open">
	<input id="map-drawer" type="checkbox" class="drawer-toggle" />

	<!-- Map Container -->
	<div class="relative drawer-content flex flex-col">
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
				{#if tenant.logoUrl}
					<img src={tenant.logoUrl} alt={tenant.name} class="mr-2 h-8 w-auto" />
				{/if}
				<span class="text-xl font-bold">{tenant.name}</span>
			</div>
		</div>

		<!-- Map -->
		<div class="h-full w-full flex-1" bind:this={mapContainer}></div>

		<!-- Floating UI elements if needed -->
	</div>

	<!-- Sidebar -->
	<div class="drawer-side z-40">
		<label for="map-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
		<aside class="flex min-h-screen w-72 flex-col border-r border-base-300 bg-base-100">
			<!-- Header -->
			<div class="border-b border-base-300 p-6" style="border-top: 4px solid {primaryColor}">
				<div class="flex items-center gap-3">
					{#if tenant.logoUrl}
						<img src={tenant.logoUrl} alt={tenant.name} class="h-10 w-auto" />
					{:else}
						<div class="rounded-lg p-2" style="background-color: {primaryColor}20">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6"
								style="color: {primaryColor}"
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
						</div>
					{/if}
					<div class="min-w-0">
						<h1 class="truncate text-lg font-bold">{tenant.name}</h1>
						<p class="text-xs text-base-content/60">Peta Interaktif Desa</p>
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
					<div class="py-8 text-center">
						<p class="text-sm text-base-content/40">No public layers available</p>
					</div>
				{:else}
					<div class="space-y-1">
						{#each data.layers as layer}
							<label
								class="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-base-200"
							>
								<input
									type="checkbox"
									class="checkbox checkbox-sm"
									style="--p: {primaryColor}"
									checked={layerVisibility[layer.id] !== false}
									onchange={() => toggleLayer(layer.id)}
								/>
								<span class="flex-grow truncate text-sm">{layer.name}</span>
								<div
									class="badge badge-xs"
									style="background-color: {primaryColor}40; color: {primaryColor}; border: none;"
								>
									{layer.geometryType.split('(')[0].substring(0, 1)}
								</div>
							</label>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Footer -->
			<div class="border-t border-base-300 p-4">
				<p class="text-center text-[10px] text-base-content/40">
					Powered by <a href="/" class="font-bold hover:underline">Peta Desa SaaS</a>
				</p>
			</div>
		</aside>
	</div>
</div>

<style>
	:global(.ol-control button) {
		background: white !important;
		color: black !important;
		border: 1px solid #ddd !important;
	}

	:global(.ol-control button:hover) {
		background: #f0f0f0 !important;
	}
</style>
