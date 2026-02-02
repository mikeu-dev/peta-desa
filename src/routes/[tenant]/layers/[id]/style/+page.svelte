<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import StyleEditor from '$lib/components/StyleEditor.svelte';
	let { data, form } = $props();

	const tenant = $derived(data.tenant);
	const layer = $derived(data.layer);

	let style = $state(untrack(() => ({ ...layer.style })));
	let isSaving = $state(false);
</script>

<svelte:head>
	<title>Style Layer: {layer.name} - {tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-4">
			<a
				href="/{tenant.slug}/layers/{layer.id}"
				class="btn btn-ghost btn-sm"
				aria-label="Kembali ke detail layer"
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
						d="M15 19l-7-7 7-7"
					/>
				</svg>
				Back
			</a>
			<div>
				<h1 class="text-2xl font-bold">Style Layer: {layer.name}</h1>
				<p class="text-base-content/60">Customize how this layer appears on the map</p>
			</div>
		</div>
		<div class="flex gap-2">
			<a href="/{tenant.slug}/layers/{layer.id}" class="btn btn-ghost">Cancel</a>
			<form
				method="post"
				action="?/save"
				use:enhance={() => {
					isSaving = true;
					return async ({ result }) => {
						isSaving = false;
					};
				}}
			>
				<input type="hidden" name="style" value={JSON.stringify(style)} />
				<button type="submit" class="btn w-full btn-primary" disabled={isSaving}>
					{#if isSaving}
						<span class="loading loading-xs loading-spinner"></span>
					{:else}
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
								d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
							/>
						</svg>
					{/if}
					Save Style
				</button>
			</form>
		</div>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			{#if form.success}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 stroke-current"
					fill="none"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			{:else}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 stroke-current"
					fill="none"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			{/if}
			<span>{form.message}</span>
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
		<!-- Sidebar Editor -->
		<div class="card border border-base-200 bg-base-100 shadow-sm lg:col-span-1">
			<div class="card-body">
				<h2 class="card-title text-sm tracking-wider text-base-content/50 uppercase">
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
							d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
						/>
					</svg>
					Map Preview
				</h2>
				<StyleEditor bind:style geometryType={layer.geometryType} />
			</div>
		</div>

		<!-- Main Preview / Map -->
		<div class="space-y-6 lg:col-span-2">
			<div class="card h-[500px] overflow-hidden border border-base-200 bg-base-100 shadow-sm">
				<div class="flex items-center justify-between border-b border-base-300 bg-base-200 p-4">
					<span class="flex items-center gap-2 text-sm font-medium">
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
								d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
							/>
						</svg>
						Live Preview
					</span>
					<div class="badge badge-outline">{layer.geometryType}</div>
				</div>
				<div
					class="relative flex flex-grow items-center justify-center bg-slate-100 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]"
				>
					<!-- Mock Map Preview -->
					<div class="space-y-4 text-center">
						<div
							class="rotate-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 shadow-xl"
						>
							{#if layer.geometryType.includes('POINT')}
								<div class="flex gap-4">
									<div
										style="width: {style.pointSize * 2}px; height: {style.pointSize *
											2}px; background: {style.fill}; border: {style.strokeWidth}px solid {style.stroke}; opacity: {style.opacity}; border-radius: 50%;"
									></div>
									<div
										style="width: {style.pointSize * 1.5}px; height: {style.pointSize *
											1.5}px; background: {style.fill}; border: {style.strokeWidth}px solid {style.stroke}; opacity: {style.opacity}; border-radius: 50%; transform: translate(10px, 20px);"
									></div>
									<div
										style="width: {style.pointSize * 2.5}px; height: {style.pointSize *
											2.5}px; background: {style.fill}; border: {style.strokeWidth}px solid {style.stroke}; opacity: {style.opacity}; border-radius: 50%; transform: translate(-5px, 15px);"
									></div>
								</div>
							{:else if layer.geometryType.includes('LINE')}
								<svg width="200" height="100" viewBox="0 0 200 100">
									<path
										d="M20,50 Q60,10 100,50 T180,50"
										fill="none"
										stroke={style.stroke}
										stroke-width={style.strokeWidth}
										stroke-opacity={style.opacity}
									/>
									<path
										d="M30,80 Q70,40 110,80 T170,80"
										fill="none"
										stroke={style.stroke}
										stroke-width={style.strokeWidth}
										stroke-opacity={style.opacity}
									/>
								</svg>
							{:else}
								<svg width="200" height="120" viewBox="0 0 200 120">
									<path
										d="M20,20 L180,30 L160,100 L40,90 Z"
										fill={style.fill}
										stroke={style.stroke}
										stroke-width={style.strokeWidth}
										fill-opacity={style.opacity}
									/>
									<path
										d="M50,40 L90,20 L110,60 L70,80 Z"
										fill={style.fill}
										stroke={style.stroke}
										stroke-width={style.strokeWidth}
										fill-opacity={style.opacity * 0.5}
									/>
								</svg>
							{/if}
						</div>
						<p class="mt-4 text-xs text-slate-400">
							Visual representation based on current settings
						</p>
					</div>
				</div>
			</div>

			<div class="alert border border-base-200 bg-base-100 shadow-sm">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					class="h-6 w-6 shrink-0 stroke-info"
					><path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					></path></svg
				>
				<div>
					<h3 class="font-bold">GeoServer Sync</h3>
					<div class="text-xs">
						Saving these settings will automatically generate a new SLD and update the layer
						configuration in GeoServer.
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
