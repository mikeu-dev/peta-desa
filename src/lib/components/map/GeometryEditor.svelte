<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Map } from 'ol';
	import { Vector as VectorSource } from 'ol/source';
	import { Draw, Modify, Snap } from 'ol/interaction';
	import { Style, Stroke, Fill, Circle as CircleStyle } from 'ol/style';
	import { MousePointer2, Hexagon, Component, PenTool, Eraser } from 'lucide-svelte';

	let { map, source, geometryType, onDrawEnd } = $props<{
		map: Map | undefined;
		source: VectorSource | undefined;
		geometryType: 'POINT' | 'LINESTRING' | 'POLYGON' | 'MULTI_POLYGON';
		onDrawEnd: (event: { geometry: any }) => void;
	}>();

	let drawInteraction: Draw | null = null;
	let snapInteraction: Snap | null = null;
	let modifyInteraction: Modify | null = null;
	let activeTool = $state<'select' | 'draw' | 'modify'>('select');

	function addInteractions() {
		if (!map || !source) return;

		// Clear previous interactions
		if (drawInteraction) map.removeInteraction(drawInteraction);
		if (snapInteraction) map.removeInteraction(snapInteraction);
		if (modifyInteraction) map.removeInteraction(modifyInteraction);

		// 1. Modify Interaction (Always active if not drawing, or active alongside draw?)
		// Usually logical to have Modify active when Select/Idle
		if (activeTool === 'modify') {
			modifyInteraction = new Modify({ source });
			map.addInteraction(modifyInteraction);
			snapInteraction = new Snap({ source });
			map.addInteraction(snapInteraction);
		}

		// 2. Draw Interaction
		if (activeTool === 'draw') {
			// Map DB geometry types to OpenLayers types
			let olType: any = 'Point';
			if (geometryType === 'LINESTRING') olType = 'LineString';
			else if (geometryType === 'POLYGON' || geometryType === 'MULTI_POLYGON') olType = 'Polygon';

			drawInteraction = new Draw({
				source: source,
				type: olType
			});

			drawInteraction.on('drawend', (evt) => {
				// Convert geometry to GeoJSON-like object or just pass feature
				// We'll let the parent handle conversion using format writers
				// But for simplicity, we pass the raw OL geometry wrapper or triggering a save intent
				const feature = evt.feature;
				const geometry = feature.getGeometry();

				// Delayed callback to allow OL to finish adding to source
				setTimeout(() => {
					// We need to convert to GeoJSON in parent or here
					// Passing raw geometry for now
					if (onDrawEnd) onDrawEnd({ geometry });
				}, 0);

				// If we only want single feature drawing per session?
				// For now continuous drawing is fine
			});

			map.addInteraction(drawInteraction);

			// Snap helps drawing too
			snapInteraction = new Snap({ source });
			map.addInteraction(snapInteraction);
		}
	}

	// React to tool changes
	$effect(() => {
		if (map && source) {
			addInteractions();
		}
	});

	onDestroy(() => {
		if (map) {
			if (drawInteraction) map.removeInteraction(drawInteraction);
			if (snapInteraction) map.removeInteraction(snapInteraction);
			if (modifyInteraction) map.removeInteraction(modifyInteraction);
		}
	});
</script>

<div class="join border border-base-300 bg-base-100 shadow-sm">
	<button
		class="btn join-item btn-sm {activeTool === 'select' ? 'btn-active btn-neutral' : 'btn-ghost'}"
		onclick={() => (activeTool = 'select')}
		title="Select / Navigate"
	>
		<MousePointer2 class="size-4" />
	</button>
	<button
		class="btn join-item btn-sm {activeTool === 'draw' ? 'btn-active btn-primary' : 'btn-ghost'}"
		onclick={() => (activeTool = 'draw')}
		title="Draw New Feature"
	>
		<PenTool class="size-4" />
		<span class="hidden lg:inline">Draw</span>
	</button>
	<button
		class="btn join-item btn-sm {activeTool === 'modify'
			? 'btn-active btn-secondary'
			: 'btn-ghost'}"
		onclick={() => (activeTool = 'modify')}
		title="Modify Features"
	>
		<Component class="size-4" />
		<span class="hidden lg:inline">Edit</span>
	</button>
</div>
