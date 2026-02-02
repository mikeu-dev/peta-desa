<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import {
		Layers,
		Info,
		ChevronRight,
		X,
		Search,
		Map as MapIcon,
		Maximize2,
		LocateFixed
	} from 'lucide-svelte';

	let { data }: { data: PageData } = $props();
	let mapContainer: HTMLDivElement;
	let popupElement: HTMLDivElement;
	let mapInstance: any = null;
	let popupInstance: any = null;

	const tenant = $derived(data.tenant);
	const primaryColor = $derived(tenant.primaryColor || '#3b82f6');
	const defaultCenter = $derived(tenant.defaultCenter || [117.0, -2.5]);
	const defaultZoom = $derived(tenant.defaultZoom || 5);

	let selectedFeature = $state<any>(null);
	let isPopupOpen = $state(false);
	let layerVisibility = $state<Record<string, boolean>>({});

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
			const { default: Overlay } = await import('ol/Overlay');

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
							serverType: 'geoserver',
							crossOrigin: 'anonymous'
						}),
						properties: { id: layer.id, name: layer.name },
						visible: true
					})
			);

			// Popup Overlay
			popupInstance = new Overlay({
				element: popupElement,
				autoPan: {
					animation: {
						duration: 250
					}
				}
			});

			// Initialize map
			mapInstance = new Map({
				target: mapContainer,
				layers: [baseLayer, ...wmsLayers],
				overlays: [popupInstance],
				view: new View({
					center: fromLonLat(defaultCenter),
					zoom: defaultZoom
				})
			});

			// Click handler for GetFeatureInfo
			mapInstance.on('singleclick', async (evt: any) => {
				const viewResolution = mapInstance.getView().getResolution();

				// Find topmost visible layer
				const layers = mapInstance.getLayers().getArray().reverse();
				const topLayer = layers.find((l: any) => l instanceof ImageLayer && l.getVisible());

				if (topLayer) {
					const url = topLayer
						.getSource()
						.getFeatureInfoUrl(evt.coordinate, viewResolution, 'EPSG:3857', {
							INFO_FORMAT: 'application/json'
						});

					if (url) {
						try {
							const response = await fetch(url);
							const result = await response.json();

							if (result.features && result.features.length > 0) {
								selectedFeature = result.features[0].properties;
								isPopupOpen = true;
								popupInstance.setPosition(evt.coordinate);
							} else {
								isPopupOpen = false;
							}
						} catch (err) {
							console.error('Feature info fetch failed:', err);
						}
					}
				} else {
					isPopupOpen = false;
				}
			});
		})();

		return () => {
			if (mapInstance) {
				mapInstance.setTarget(undefined);
			}
		};
	});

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

	function closePopup() {
		isPopupOpen = false;
		if (popupInstance) popupInstance.setPosition(undefined);
	}

	function resetView() {
		if (mapInstance) {
			const { fromLonLat } = require('ol/proj');
			mapInstance.getView().animate({
				center: fromLonLat(defaultCenter),
				zoom: defaultZoom,
				duration: 1000
			});
		}
	}
</script>

<svelte:head>
	<title>{tenant.name} - Peta Publik</title>
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@v8.2.0/ol.css" />
</svelte:head>

<div class="drawer h-screen lg:drawer-open">
	<input id="map-drawer" type="checkbox" class="drawer-toggle" />

	<!-- Map Container -->
	<div class="relative drawer-content flex flex-col overflow-hidden">
		<!-- Mobile navbar -->
		<div
			class="navbar absolute top-0 left-0 z-20 w-full bg-base-100/80 shadow-sm backdrop-blur-md lg:hidden"
		>
			<div class="flex-none">
				<label for="map-drawer" class="drawer-button btn btn-square text-primary btn-ghost">
					<Layers class="size-6" />
				</label>
			</div>
			<div class="flex-1">
				{#if tenant.logoUrl}
					<img src={tenant.logoUrl} alt={tenant.name} class="mr-2 h-8 w-auto" />
				{/if}
				<span class="truncate text-lg font-black">{tenant.name}</span>
			</div>
		</div>

		<!-- Map Tools (Floating) -->
		<div class="absolute top-20 left-4 z-10 flex flex-col gap-2 lg:top-4">
			<button
				class="btn btn-circle shadow-lg btn-sm btn-primary"
				onclick={resetView}
				title="Reset View"
			>
				<LocateFixed class="size-4" />
			</button>
			<button
				class="btn btn-circle border-base-300 bg-base-100 text-base-content shadow-lg btn-sm"
				title="Fullscreen"
			>
				<Maximize2 class="size-4" />
			</button>
		</div>

		<!-- Map -->
		<div class="h-full w-full flex-1" bind:this={mapContainer}></div>

		<!-- Popup Overlay -->
		<div bind:this={popupElement} class="pointer-events-auto absolute max-w-[320px] min-w-[240px]">
			{#if isPopupOpen && selectedFeature}
				<div
					class="animate-in fade-in zoom-in card border border-base-200 bg-base-100 shadow-2xl duration-200"
				>
					<div class="card-body p-0">
						<div
							class="flex items-center justify-between rounded-t-2xl border-b border-base-200 bg-primary/5 p-4"
						>
							<div class="flex items-center gap-2">
								<Info class="size-4 text-primary" />
								<span class="text-sm font-bold">Informasi Fitur</span>
							</div>
							<button class="btn btn-circle btn-ghost btn-xs" onclick={closePopup}>
								<X class="size-3" />
							</button>
						</div>
						<div class="max-h-[300px] overflow-y-auto p-4">
							<table class="table table-xs">
								<tbody>
									{#each Object.entries(selectedFeature) as [key, value]}
										{#if key !== 'bbox' && key !== 'geom'}
											<tr>
												<th class="font-medium capitalize opacity-50">{key.replace(/_/g, ' ')}</th>
												<td class="font-bold">{value}</td>
											</tr>
										{/if}
									{/each}
								</tbody>
							</table>
						</div>
					</div>
					<!-- Pointer -->
					<div
						class="absolute bottom-[-10px] left-1/2 h-0 w-0 -translate-x-1/2 border-t-[10px] border-r-[10px] border-l-[10px] border-t-base-100 border-r-transparent border-l-transparent drop-shadow-md"
					></div>
				</div>
			{/if}
		</div>
	</div>

	<!-- Sidebar -->
	<div class="drawer-side z-30">
		<label for="map-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
		<aside class="flex h-full w-80 flex-col border-r border-base-300 bg-base-100 shadow-2xl">
			<!-- Header -->
			<div
				class="relative p-6 pt-10"
				style="background: linear-gradient(to bottom, {primaryColor}15, transparent)"
			>
				<div class="flex items-center gap-4">
					{#if tenant.logoUrl}
						<div class="avatar">
							<div class="h-12 w-12 rounded-xl bg-white p-1 shadow-md">
								<img src={tenant.logoUrl} alt={tenant.name} />
							</div>
						</div>
					{:else}
						<div class="rounded-xl p-3 shadow-md" style="background-color: white">
							<MapIcon class="size-6" style="color: {primaryColor}" />
						</div>
					{/if}
					<div class="min-w-0">
						<h1 class="truncate text-xl font-black tracking-tight">{tenant.name}</h1>
						<p class="text-[10px] font-bold tracking-widest uppercase opacity-40">
							Portal Geospasial Desa
						</p>
					</div>
				</div>
			</div>

			<!-- Search Bar -->
			<div class="px-4 pb-4">
				<div class="group relative">
					<Search
						class="absolute top-1/2 left-3 size-4 -translate-y-1/2 opacity-40 transition-colors group-focus-within:text-primary"
					/>
					<input
						type="text"
						placeholder="Cari layer atau fitur..."
						class="input-bordered input input-sm w-full rounded-full border-none bg-base-200 pl-10 transition-all focus:bg-base-100"
					/>
				</div>
			</div>

			<!-- Layers Section -->
			<div class="flex-1 space-y-6 overflow-y-auto px-4 py-2">
				<div>
					<div class="mb-4 flex items-center justify-between">
						<h2 class="text-[10px] font-black tracking-[0.2em] uppercase opacity-40">
							Katalog Peta
						</h2>
						<span class="badge badge-ghost font-mono badge-sm text-[9px] opacity-60"
							>{data.layers.length} Layers</span
						>
					</div>

					{#if data.layers.length === 0}
						<div
							class="flex flex-col items-center justify-center space-y-3 py-12 text-center opacity-30"
						>
							<Layers class="size-10 stroke-1" />
							<p class="text-xs font-medium italic">Belum ada layer publik</p>
						</div>
					{:else}
						<div class="space-y-2">
							{#each data.layers as layer}
								{@const isVisible = layerVisibility[layer.id] !== false}
								<div
									class="group flex items-center justify-between rounded-2xl border p-3 transition-all duration-300 {isVisible
										? 'border-primary/20 bg-base-200 shadow-sm'
										: 'border-transparent opacity-60 hover:opacity-100'}"
								>
									<div class="flex items-center gap-3 overflow-hidden">
										<!-- Custom Legend Icon based on style -->
										<div class="relative">
											<div
												class="flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110"
												style="
													background-color: {isVisible ? (layer.style as any)?.fill || primaryColor + '20' : 'transparent'};
													border-color: {(layer.style as any)?.stroke || primaryColor};
													border-width: {(layer.style as any)?.strokeWidth || 1}px;
												"
											>
												<span
													class="text-[10px] font-black"
													style="color: {(layer.style as any)?.stroke || primaryColor}"
												>
													{layer.geometryType.charAt(0)}
												</span>
											</div>

											{#if isVisible}
												<div
													class="absolute -top-1 -right-1 h-3 w-3 animate-pulse rounded-full border-2 border-base-200 bg-primary"
												></div>
											{/if}
										</div>

										<div class="min-w-0">
											<p class="truncate text-sm font-bold tracking-tight">{layer.name}</p>
											<p class="text-[9px] font-medium tracking-wider opacity-40">
												{layer.geometryType.replace('MULTI', '')}
											</p>
										</div>
									</div>

									<input
										type="checkbox"
										class="toggle toggle-primary toggle-sm"
										checked={isVisible}
										onchange={() => toggleLayer(layer.id)}
									/>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</div>

			<!-- Footer -->
			<div class="border-t border-base-200 p-4">
				<div
					class="group flex cursor-pointer items-center justify-between rounded-2xl bg-base-200/50 p-4 transition-all hover:bg-primary hover:text-primary-content"
				>
					<div class="flex items-center gap-3">
						<div class="rounded-lg bg-primary/10 p-2 group-hover:bg-white/20">
							<Info class="size-4" />
						</div>
						<div class="text-[10px]">
							<p class="font-bold">Butuh bantuan?</p>
							<p class="opacity-60">Panduan penggunaan peta</p>
						</div>
					</div>
					<ChevronRight class="size-4 opacity-40 group-hover:opacity-100" />
				</div>

				<p class="mt-4 text-center text-[9px] font-bold tracking-widest uppercase opacity-20">
					Powered by PetaDesa SaaS
				</p>
			</div>
		</aside>
	</div>
</div>

<style>
	:global(.ol-control) {
		display: none; /* We use custom controls */
	}

	/* Force cursor style when map is interactive */
	:global(.ol-viewport) {
		cursor: crosshair;
	}

	@keyframes zoom-in {
		from {
			opacity: 0;
			transform: translateY(10px) scale(0.95);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}
	.animate-in {
		animation: zoom-in 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
</style>
