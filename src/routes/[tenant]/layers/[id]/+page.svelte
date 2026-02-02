<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import GeometryEditor from '$lib/components/map/GeometryEditor.svelte';
	import DynamicFeatureForm from '$lib/components/forms/DynamicFeatureForm.svelte';
	import { Map, View } from 'ol';
	import TileLayer from 'ol/layer/Tile';
	import VectorLayer from 'ol/layer/Vector';
	import VectorSource from 'ol/source/Vector';
	import OSM from 'ol/source/OSM';
	import GeoJSON from 'ol/format/GeoJSON';
	import { fromLonLat } from 'ol/proj';
	import { Style, Stroke, Fill, Circle as CircleStyle } from 'ol/style';
	import { ArrowLeft, Save, Trash2, Settings } from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	let mapContainer: HTMLElement;
	let mapInstance = $state<Map>();
	let vectorSource = $state<VectorSource>();
	let vectorLayer: VectorLayer<VectorSource>;

	// Feature State
	let selectedFeatureId = $state<string | null>(null);
	let featureProperties = $state<any>({});
	let isSaving = $state(false);

	// Form Modal State
	let isFormOpen = $state(false);
	let pendingGeometry = $state<any>(null);
	let formInitialData = $state<any>({});

	const layer = $derived(data.layer);
	const schema = $derived(data.schema);

	onMount(async () => {
		// Init Map
		vectorSource = new VectorSource({
			format: new GeoJSON(),
			url: `/api/v1/layers/${layer.id}/features` // We actually need a GET endpoint for features or load via existing
			// Since we don't have GET /features yet for raw JSON, we might rely on regular WMS/WFS or just load empty and let user draw
			// For editing, let's load features from the existing export endpoint logic or create a lightweight GET
		});

		// Load features manually for now via existing export logic repurposed or just empty
		// Actually we can use the WMS layer for visual referencing and load specific feature for editing?
		// Phase 9 is "Digitization", so creating new features is priority.
		// Let's assume empty source or try to fetch existing.
		// For now, let's just initialize empty for drawing new ones.

		vectorLayer = new VectorLayer({
			source: vectorSource,
			style: new Style({
				fill: new Fill({ color: 'rgba(255, 255, 255, 0.2)' }),
				stroke: new Stroke({ color: '#ffcc33', width: 2 }),
				image: new CircleStyle({
					radius: 7,
					fill: new Fill({ color: '#ffcc33' })
				})
			})
		});

		mapInstance = new Map({
			target: mapContainer,
			layers: [new TileLayer({ source: new OSM() }), vectorLayer],
			view: new View({
				center: fromLonLat([110.3695, -7.7956]), // Default Yogyakarta
				zoom: 12
			})
		});

		// Load existing data if possible (using the export endpoint as a hacky GET for now or standard openlayers load)
		const response = await fetch(`/api/v1/layers/${layer.id}/export`);
		if (response.ok) {
			const geoJson = await response.json();
			const features = new GeoJSON().readFeatures(geoJson, {
				featureProjection: 'EPSG:3857'
			});
			vectorSource.clear();
			vectorSource.addFeatures(features);
			if (features.length > 0) {
				mapInstance.getView().fit(vectorSource.getExtent(), { padding: [50, 50, 50, 50] });
			}
		}
	});

	async function handleDrawEnd({ geometry }: { geometry: any }) {
		// Here we get RAW OL Geometry.
		// We usually want to open a modal to fill attributes first.

		// Convert to GeoJSON geometry
		const writer = new GeoJSON();
		const geoJsonGeom = writer.writeGeometryObject(geometry, {
			featureProjection: 'EPSG:3857',
			dataProjection: 'EPSG:4326'
		});

		pendingGeometry = geoJsonGeom;

		// Prepare initial data based on schema
		const initData: any = {};
		schema.forEach((field) => {
			initData[field.fieldName] = ''; // Default empty
		});

		formInitialData = initData;
		isFormOpen = true;
	}

	async function handleFormSubmit(formData: any) {
		if (!pendingGeometry) return;

		await saveFeature(pendingGeometry, formData);

		// Reset and close
		isFormOpen = false;
		pendingGeometry = null;
	}

	function handleFormCancel() {
		isFormOpen = false;
		pendingGeometry = null;
		// Ideally remove the drawn feature from map source if not saved
		// But map interaction might keep it until refresh.
		// A simple refresh of source or reload page data would clean it.
		vectorSource?.refresh(); // Re-fetch from server (clears unsaved local drawings)
	}

	async function saveFeature(geom: any, props: any) {
		isSaving = true;
		try {
			const res = await fetch('/api/v1/features', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					tenantId: data.tenant.id,
					layerId: layer.id,
					geometry: geom,
					properties: props
				})
			});

			if (res.ok) {
				// Success
				// Reload data?
			} else {
				alert('Gagal menyimpan fitur');
			}
		} catch (e) {
			console.error(e);
			alert('Error saving feature');
		} finally {
			isSaving = false;
		}
	}
</script>

<svelte:head>
	<title>Edit Layer: {layer.name}</title>
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@v8.2.0/ol.css" />
</svelte:head>

<!-- Attribute Form Modal -->
<input type="checkbox" id="feature-form-modal" class="modal-toggle" checked={isFormOpen} />
<div class="modal">
	<div class="modal-box">
		<h3 class="mb-4 text-lg font-bold">Atribut Fitur Baru</h3>
		<DynamicFeatureForm
			{schema}
			initialData={formInitialData}
			onSubmit={handleFormSubmit}
			onCancel={handleFormCancel}
		/>
	</div>
</div>

<div class="flex h-screen flex-col bg-base-100">
	<!-- Header -->
	<div
		class="navbar z-10 items-center justify-between border-b border-base-200 bg-base-100 px-4 py-2"
	>
		<div class="flex items-center gap-3">
			<a href="/{data.tenant.slug}/layers" class="btn btn-circle btn-ghost btn-sm">
				<ArrowLeft class="size-5" />
			</a>
			<div>
				<h1 class="flex items-center gap-2 text-lg font-bold">
					{layer.name}
					<div class="badge badge-outline text-xs badge-primary">{layer.geometryType}</div>
				</h1>
				<p class="text-xs text-base-content/60">Editor Mode</p>
			</div>
		</div>

		<div class="flex items-center gap-2">
			<button class="btn gap-2 btn-ghost btn-sm">
				<Settings class="size-4" />
				Schema
			</button>
			<button class="btn gap-2 btn-sm btn-primary" disabled={isSaving}>
				<Save class="size-4" />
				Save All
			</button>
		</div>
	</div>

	<!-- Toolbar + Map -->
	<div class="relative flex-1 overflow-hidden">
		<div bind:this={mapContainer} class="h-full w-full bg-base-200"></div>

		<!-- Floating Editor Toolbar -->
		{#if mapInstance && vectorSource}
			<div class="absolute top-4 left-4 z-20">
				<GeometryEditor
					map={mapInstance}
					source={vectorSource}
					geometryType={layer.geometryType as any}
					onDrawEnd={handleDrawEnd}
				/>
			</div>
		{/if}

		<!-- Legend / Info Panel -->
		<div
			class="card absolute right-4 bottom-4 z-20 w-64 border border-base-200 bg-base-100 p-4 shadow-xl"
		>
			<h3 class="mb-2 text-xs font-bold uppercase">Layer Statistics</h3>
			<div class="flex justify-between text-sm">
				<span>Features</span>
				<span class="font-mono font-bold">Loaded</span>
			</div>
		</div>
	</div>
</div>
