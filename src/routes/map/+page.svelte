<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import {
		Globe,
		Layers,
		Info,
		X,
		Search,
		ChevronRight,
		ArrowRight,
		Building2,
		LocateFixed
	} from 'lucide-svelte';

	let { data }: { data: PageData } = $props();
	let mapContainer: HTMLDivElement;
	let popupElement: HTMLDivElement;
	let mapInstance: any = null;
	let popupInstance: any = null;

	let selectedFeature = $state<any>(null);
	let isPopupOpen = $state(false);
	let layerVisibility = $state<Record<string, boolean>>({});
	let searchQuery = $state('');

	// Group layers by tenant for organized display
	const layersByTenant = $derived(
		data.layers.reduce(
			(acc, layer) => {
				if (!acc[layer.tenantId]) {
					acc[layer.tenantId] = {
						name: layer.tenantName,
						slug: layer.tenantSlug,
						logo: layer.tenantLogo,
						layers: []
					};
				}
				acc[layer.tenantId].layers.push(layer);
				return acc;
			},
			{} as Record<string, any>
		)
	);

	const filteredTenants = $derived(
		Object.entries(layersByTenant).filter(
			([_, tenant]: [string, any]) =>
				tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				tenant.layers.some((l: any) => l.name.toLowerCase().includes(searchQuery.toLowerCase()))
		)
	);

	onMount(() => {
		(async () => {
			const { default: Map } = await import('ol/Map');
			const { default: View } = await import('ol/View');
			const { default: TileLayer } = await import('ol/layer/Tile');
			const { default: ImageLayer } = await import('ol/layer/Image');
			const { default: OSM } = await import('ol/source/OSM');
			const { default: ImageWMS } = await import('ol/source/ImageWMS');
			const { fromLonLat } = await import('ol/proj');
			const { default: Overlay } = await import('ol/Overlay');

			const baseLayer = new TileLayer({ source: new OSM() });

			const wmsLayers = data.layers.map(
				(layer) =>
					new ImageLayer({
						source: new ImageWMS({
							url: layer.wmsUrl!,
							params: { LAYERS: layer.layerName, TILED: true },
							serverType: 'geoserver',
							crossOrigin: 'anonymous'
						}),
						properties: { id: layer.id },
						visible: true
					})
			);

			popupInstance = new Overlay({
				element: popupElement,
				autoPan: { animation: { duration: 250 } }
			});

			mapInstance = new Map({
				target: mapContainer,
				layers: [baseLayer, ...wmsLayers],
				overlays: [popupInstance],
				view: new View({
					center: fromLonLat([117.0, -2.5]), // Indonesia center
					zoom: 5
				})
			});

			mapInstance.on('singleclick', async (evt: any) => {
				const viewResolution = mapInstance.getView().getResolution();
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
							console.error(err);
							isPopupOpen = false;
						}
					}
				} else {
					isPopupOpen = false;
				}
			});
		})();

		return () => {
			if (mapInstance) mapInstance.setTarget(undefined);
		};
	});

	function toggleLayer(layerId: string) {
		const visible = !(layerVisibility[layerId] !== false);
		layerVisibility[layerId] = visible;
		if (mapInstance) {
			const layer = mapInstance
				.getLayers()
				.getArray()
				.find((l: any) => l.get('id') === layerId);
			if (layer) layer.setVisible(visible);
		}
	}

	function resetView() {
		if (mapInstance) {
			const { fromLonLat } = require('ol/proj');
			mapInstance.getView().animate({
				center: fromLonLat([117.0, -2.5]),
				zoom: 5,
				duration: 800
			});
		}
	}
</script>

<svelte:head>
	<title>Global Explorer - PetaDesa</title>
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@v8.2.0/ol.css" />
</svelte:head>

<div class="drawer h-screen lg:drawer-open">
	<input id="map-drawer" type="checkbox" class="drawer-toggle" />

	<!-- Main Map View -->
	<div class="relative drawer-content flex flex-col overflow-hidden bg-base-300">
		<!-- Simple Glass Navbar -->
		<div
			class="navbar absolute top-4 right-4 left-4 z-20 w-auto rounded-2xl border border-white/20 bg-base-100/60 shadow-lg backdrop-blur-md transition-all"
		>
			<div class="flex-none lg:hidden">
				<label for="map-drawer" class="btn btn-square text-primary btn-ghost">
					<Layers class="size-6" />
				</label>
			</div>
			<div class="flex-1 px-4">
				<a href="/" class="flex items-center gap-2 text-lg leading-none font-bold">
					<div class="rounded-md bg-primary p-1 text-primary-content">
						<Globe class="size-5" />
					</div>
					<span>Peta<span class="text-primary italic">Desa</span> Explorer</span>
				</a>
			</div>
			<div class="flex-none gap-2 px-2">
				<button class="btn btn-circle btn-ghost btn-sm" onclick={resetView}>
					<LocateFixed class="size-4" />
				</button>
				<div class="h-6 w-px bg-base-content/10"></div>
				<a href="/register" class="btn rounded-full px-6 btn-sm btn-primary">Daftar Desa</a>
			</div>
		</div>

		<!-- Map Container -->
		<div class="h-full w-full" bind:this={mapContainer}></div>

		<!-- Popup -->
		<div bind:this={popupElement} class="pointer-events-auto absolute">
			{#if isPopupOpen && selectedFeature}
				<div
					class="animate-in fade-in slide-in-from-bottom-2 card min-w-[280px] overflow-hidden border border-base-200 bg-base-100 shadow-2xl duration-300"
				>
					<div class="flex items-center justify-between bg-primary p-3 text-primary-content">
						<div class="flex items-center gap-2">
							<Info class="size-4" />
							<span class="text-[10px] font-black tracking-widest uppercase">Detail Informasi</span>
						</div>
						<button
							class="btn btn-circle text-white btn-ghost btn-xs"
							onclick={() => (isPopupOpen = false)}
						>
							<X class="size-4" />
						</button>
					</div>
					<div class="max-h-[300px] overflow-y-auto p-4">
						<table class="table table-xs">
							<tbody>
								{#each Object.entries(selectedFeature) as [key, value]}
									{#if !['bbox', 'geom', 'id'].includes(key)}
										<tr>
											<th class="text-[10px] font-medium capitalize opacity-50"
												>{key.replace(/_/g, ' ')}</th
											>
											<td class="text-xs font-bold">{value}</td>
										</tr>
									{/if}
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{/if}
		</div>
	</div>

	<!-- Sidebar Explorer -->
	<div class="drawer-side z-40">
		<label for="map-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
		<aside class="flex h-full w-85 flex-col border-r border-base-300 bg-base-100 shadow-2xl">
			<!-- Sidebar Header -->
			<div class="space-y-4 p-6">
				<h2 class="text-2xl font-black tracking-tight">Eksplorasi</h2>
				<p class="text-xs leading-relaxed font-medium text-base-content/60">
					Temukan dan jelajahi data spasial dari seluruh tenant PetaDesa di Indonesia.
				</p>

				<div class="group relative">
					<Search
						class="absolute top-1/2 left-3 size-4 -translate-y-1/2 opacity-30 transition-colors group-focus-within:text-primary"
					/>
					<input
						bind:value={searchQuery}
						type="text"
						placeholder="Cari desa atau layer..."
						class="input-bordered input w-full rounded-2xl border-none bg-base-200 pl-10 focus:bg-base-100 focus:shadow-inner"
					/>
				</div>
			</div>

			<!-- Tenant & Layer List -->
			<div class="flex-1 space-y-8 overflow-y-auto px-6 py-2">
				{#each filteredTenants as [tenantId, tenant]}
					<div class="space-y-4">
						<div class="flex items-center justify-between">
							<div class="flex items-center gap-3">
								<div class="avatar">
									<div class="flex h-8 w-8 items-center justify-center rounded-lg bg-base-200 p-1">
										{#if tenant.logo}
											<img src={tenant.logo} alt={tenant.name} />
										{:else}
											<Building2 class="size-4 opacity-40" />
										{/if}
									</div>
								</div>
								<div class="min-w-0">
									<p class="truncate text-sm font-black">{tenant.name}</p>
									<a
										href="/{tenant.slug}/map"
										class="flex items-center gap-1 text-[9px] font-bold tracking-tighter text-primary uppercase hover:underline"
									>
										Buka Portal Desa <ArrowRight class="size-2" />
									</a>
								</div>
							</div>
						</div>

						<div class="grid grid-cols-1 gap-2 pl-2">
							{#each tenant.layers as layer}
								{@const isVisible = layerVisibility[layer.id] !== false}
								<button
									onclick={() => toggleLayer(layer.id)}
									class="flex items-center justify-between rounded-2xl border p-3 transition-all duration-300 {isVisible
										? 'border-primary/20 bg-base-200 shadow-sm'
										: 'border-transparent opacity-50 hover:opacity-100'}"
								>
									<div class="flex min-w-0 items-center gap-3">
										<div
											class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
											style="
												background-color: {isVisible ? (layer.style as any)?.fill || '#3b82f620' : 'transparent'};
												border-color: {(layer.style as any)?.stroke || '#3b82f6'};
												border-width: 1px;
											"
										>
											<span
												class="text-[9px] font-black"
												style="color: {(layer.style as any)?.stroke || '#3b82f6'}"
											>
												{layer.geometryType.charAt(0)}
											</span>
										</div>

										<span class="truncate text-xs leading-none font-bold">{layer.name}</span>
									</div>
									<div class="ml-2 flex-none">
										<div
											class="h-2 w-2 rounded-full {isVisible
												? 'bg-primary shadow-[0_0_8px_oklch(var(--p))]'
												: 'bg-base-content/20'}"
										></div>
									</div>
								</button>
							{/each}
						</div>
					</div>
				{:else}
					<div class="py-20 text-center space-y-4 opacity-30">
						<Search class="size-12 mx-auto stroke-1" />
						<p class="text-sm font-medium italic">Tidak ditemukan desa atau layer yang sesuai</p>
					</div>
				{/each}
			</div>

			<!-- Sidebar Footer -->
			<div class="border-t border-base-200 p-6">
				<div
					class="flex items-center justify-between text-[10px] font-bold tracking-widest uppercase opacity-30"
				>
					<span>Open Data Indonesia</span>
					<div class="flex gap-2">
						<div class="h-1 w-1 rounded-full bg-current"></div>
						<div class="h-1 w-1 rounded-full bg-current"></div>
						<div class="h-1 w-1 rounded-full bg-current"></div>
					</div>
				</div>
			</div>
		</aside>
	</div>
</div>

<style>
	:global(.ol-control) {
		display: none !important;
	}
	:global(.ol-viewport) {
		cursor: crosshair;
	}
</style>
