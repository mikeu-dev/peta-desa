<script lang="ts">
	interface StyleSettings {
		fill: string;
		stroke: string;
		strokeWidth: number;
		opacity: number;
		pointSize: number;
	}

	let {
		style = $bindable({
			fill: '#3b82f6',
			stroke: '#2563eb',
			strokeWidth: 2,
			opacity: 0.7,
			pointSize: 6
		}),
		geometryType = 'POLYGON'
	} = $props<{
		style: StyleSettings;
		geometryType: string;
	}>();

	const isPoint = $derived(geometryType.includes('POINT'));
	const isLine = $derived(geometryType.includes('LINE'));
	const isPolygon = $derived(!isPoint && !isLine);
</script>

<div class="space-y-4">
	{#if isPolygon || isPoint}
		<div class="form-control w-full">
			<label class="label" for="fill">
				<span class="label-text font-medium">Fill Color</span>
			</label>
			<div class="flex items-center gap-3">
				<input
					type="color"
					id="fill"
					bind:value={style.fill}
					class="input-bordered input h-12 w-24 p-1"
				/>
				<input
					type="text"
					bind:value={style.fill}
					class="input-bordered input grow font-mono uppercase"
				/>
			</div>
		</div>
	{/if}

	<div class="form-control w-full">
		<label class="label" for="stroke">
			<span class="label-text font-medium">Stroke Color</span>
		</label>
		<div class="flex items-center gap-3">
			<input
				type="color"
				id="stroke"
				bind:value={style.stroke}
				class="input-bordered input h-12 w-24 p-1"
			/>
			<input
				type="text"
				bind:value={style.stroke}
				class="input-bordered input grow font-mono uppercase"
			/>
		</div>
	</div>

	<div class="grid grid-cols-2 gap-4">
		<div class="form-control">
			<label class="label" for="strokeWidth">
				<span class="label-text font-medium">Stroke Width</span>
			</label>
			<input
				type="range"
				id="strokeWidth"
				min="0"
				max="10"
				step="0.5"
				bind:value={style.strokeWidth}
				class="range range-primary range-sm"
			/>
			<div class="mt-1 flex justify-between px-2 text-xs">
				<span>0</span>
				<span>{style.strokeWidth}</span>
				<span>10</span>
			</div>
		</div>

		{#if isPoint}
			<div class="form-control">
				<label class="label" for="pointSize">
					<span class="label-text font-medium">Point Size</span>
				</label>
				<input
					type="range"
					id="pointSize"
					min="1"
					max="50"
					step="1"
					bind:value={style.pointSize}
					class="range range-primary range-sm"
				/>
				<div class="mt-1 flex justify-between px-2 text-xs">
					<span>1</span>
					<span>{style.pointSize}</span>
					<span>50</span>
				</div>
			</div>
		{/if}
	</div>

	<div class="form-control">
		<label class="label" for="opacity">
			<span class="label-text font-medium">Opacity</span>
		</label>
		<input
			type="range"
			id="opacity"
			min="0"
			max="1"
			step="0.1"
			bind:value={style.opacity}
			class="range range-primary range-sm"
		/>
		<div class="mt-1 flex justify-between px-2 text-xs">
			<span>0</span>
			<span>{Math.round(style.opacity * 100)}%</span>
			<span>100</span>
		</div>
	</div>

	<!-- Preview -->
	<div class="mt-6">
		<div class="label">
			<span class="label-text font-medium">Preview</span>
		</div>
		<div
			class="flex h-32 items-center justify-center overflow-hidden rounded-lg border border-base-300 bg-base-200"
		>
			{#if isPoint}
				<div
					style="
						width: {style.pointSize * 2}px; 
						height: {style.pointSize * 2}px; 
						background-color: {style.fill}; 
						border: {style.strokeWidth}px solid {style.stroke}; 
						opacity: {style.opacity};
						border-radius: 50%;
					"
				></div>
			{:else if isLine}
				<div
					style="
						width: 100px; 
						height: 0; 
						border-top: {style.strokeWidth}px solid {style.stroke}; 
						opacity: {style.opacity};
					"
				></div>
			{:else}
				<div
					style="
						width: 100px; 
						height: 60px; 
						background-color: {style.fill}; 
						border: {style.strokeWidth}px solid {style.stroke}; 
						opacity: {style.opacity};
						border-radius: 4px;
					"
				></div>
			{/if}
		</div>
	</div>
</div>
