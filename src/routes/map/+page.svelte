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

<div class="map-page">
	<aside class="sidebar">
		<div class="sidebar-header">
			<h1>🗺️ Peta Desa</h1>
			<p>Interactive Village Map</p>
		</div>

		<div class="layers-panel">
			<h2>Layers</h2>
			{#if data.layers.length === 0}
				<p class="empty">No public layers available</p>
			{:else}
				<div class="layer-list">
					{#each data.layers as layer}
						<label class="layer-item">
							<input
								type="checkbox"
								checked={layerVisibility[layer.id] !== false}
								onchange={() => toggleLayer(layer.id)}
							/>
							<span class="layer-icon">
								{#if layer.geometryType === 'POINT'}📍
								{:else if layer.geometryType === 'LINESTRING'}〰️
								{:else}🔷{/if}
							</span>
							<span class="layer-name">{layer.name}</span>
						</label>
					{/each}
				</div>
			{/if}
		</div>

		<div class="sidebar-footer">
			<a href="/admin" class="admin-link">Admin Panel →</a>
		</div>
	</aside>

	<div class="map-container" bind:this={mapContainer}></div>
</div>

<style>
	.map-page {
		display: flex;
		height: 100vh;
		overflow: hidden;
	}

	.sidebar {
		width: 280px;
		background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
		color: white;
		display: flex;
		flex-direction: column;
		z-index: 10;
	}

	.sidebar-header {
		padding: 1.5rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	}

	.sidebar-header h1 {
		font-size: 1.5rem;
		font-weight: 700;
		margin: 0;
	}

	.sidebar-header p {
		color: #94a3b8;
		font-size: 0.875rem;
		margin: 0.25rem 0 0;
	}

	.layers-panel {
		flex: 1;
		padding: 1.5rem;
		overflow-y: auto;
	}

	.layers-panel h2 {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: #94a3b8;
		margin: 0 0 1rem;
	}

	.layer-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.layer-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 0.5rem;
		cursor: pointer;
		transition: background 0.2s ease;
	}

	.layer-item:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	.layer-item input {
		accent-color: #3b82f6;
	}

	.layer-icon {
		font-size: 1.25rem;
	}

	.layer-name {
		font-size: 0.875rem;
	}

	.empty {
		color: #64748b;
		font-size: 0.875rem;
	}

	.sidebar-footer {
		padding: 1rem 1.5rem;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
	}

	.admin-link {
		display: block;
		padding: 0.75rem;
		background: rgba(59, 130, 246, 0.2);
		color: #60a5fa;
		border-radius: 0.5rem;
		text-align: center;
		text-decoration: none;
		font-size: 0.875rem;
		transition: all 0.2s ease;
	}

	.admin-link:hover {
		background: rgba(59, 130, 246, 0.3);
	}

	.map-container {
		flex: 1;
		height: 100%;
	}

	:global(.ol-control button) {
		background: #1e293b !important;
	}

	:global(.ol-control button:hover) {
		background: #334155 !important;
	}
</style>
