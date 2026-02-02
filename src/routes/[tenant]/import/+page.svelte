<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import type { PageData } from './$types';

	let { data, form }: { data: PageData; form: any } = $props();

	// Ensure tenant exists to avoid a11y/lint issues
	const tenant = $derived(data.tenant || { name: '', slug: '' });

	let mode = $state<'new' | 'existing'>('new');
	let selectedFile = $state<File | null>(null);
	let dragOver = $state(false);

	function handleFileSelect(e: Event) {
		const input = e.target as HTMLInputElement;
		if (input.files?.[0]) {
			selectedFile = input.files[0];
		}
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		dragOver = false;
		if (e.dataTransfer?.files?.[0]) {
			selectedFile = e.dataTransfer.files[0];
		}
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		dragOver = true;
	}

	function handleDragLeave() {
		dragOver = false;
	}

	function formatFileSize(bytes: number): string {
		if (bytes < 1024) return bytes + ' B';
		if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
		return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
	}
</script>

<svelte:head>
	<title>Import GIS Data - {tenant.name}</title>
</svelte:head>

<div class="mx-auto max-w-2xl space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/{tenant.slug}">Dashboard</a></li>
			<li><a href="/{tenant.slug}/layers">Layers</a></li>
			<li>Import</li>
		</ul>
	</div>

	<div>
		<h1 class="text-3xl font-bold">Import GIS Data</h1>
		<p class="text-base-content/60">Upload GeoJSON files to import features</p>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			{#if form.success}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 shrink-0 stroke-current"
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
					class="h-6 w-6 shrink-0 stroke-current"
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
			{#if form.success && form.layerId}
				<a href="/{tenant.slug}/layers/{form.layerId}" class="btn btn-ghost btn-sm">View Layer</a>
			{/if}
		</div>
	{/if}

	<form
		method="post"
		action="?/import"
		enctype="multipart/form-data"
		use:enhance
		class="card bg-base-100 shadow-sm"
	>
		<div class="card-body space-y-6">
			<!-- File Upload -->
			<div>
				<label class="label" for="file">
					<span class="label-text font-medium">GeoJSON File *</span>
				</label>
				<div
					class="cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors {dragOver
						? 'border-primary bg-primary/10'
						: 'border-base-300'}"
					ondrop={handleDrop}
					ondragover={handleDragOver}
					ondragleave={handleDragLeave}
					role="button"
					tabindex="0"
				>
					<input
						type="file"
						id="file"
						name="file"
						accept=".json,.geojson"
						class="hidden"
						onchange={handleFileSelect}
					/>

					{#if selectedFile}
						<div class="flex items-center justify-center gap-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-10 w-10 text-success"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							<div class="text-left">
								<p class="font-medium">{selectedFile.name}</p>
								<p class="text-sm text-base-content/60">{formatFileSize(selectedFile.size)}</p>
							</div>
							<button
								type="button"
								class="btn btn-ghost btn-sm"
								onclick={() => (selectedFile = null)}
							>
								Change
							</button>
						</div>
					{:else}
						<label for="file" class="cursor-pointer">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="mx-auto mb-3 h-12 w-12 text-base-content/30"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
								/>
							</svg>
							<p class="font-medium">Drop file here or click to browse</p>
							<p class="mt-1 text-sm text-base-content/60">
								Supports .json and .geojson files (max 10MB)
							</p>
						</label>
					{/if}
				</div>
			</div>

			<!-- Import Mode -->
			<div>
				<label class="label">
					<span class="label-text font-medium">Import To</span>
				</label>
				<div class="flex gap-4">
					<label class="flex cursor-pointer items-center gap-2">
						<input
							type="radio"
							name="mode"
							value="new"
							class="radio radio-primary"
							checked={mode === 'new'}
							onchange={() => (mode = 'new')}
						/>
						<span>Create new layer</span>
					</label>
					<label class="flex cursor-pointer items-center gap-2">
						<input
							type="radio"
							name="mode"
							value="existing"
							class="radio radio-primary"
							checked={mode === 'existing'}
							onchange={() => (mode = 'existing')}
						/>
						<span>Existing layer</span>
					</label>
				</div>
			</div>

			<!-- New Layer Name -->
			{#if mode === 'new'}
				<div class="form-control">
					<label class="label" for="layerName">
						<span class="label-text">Layer Name *</span>
					</label>
					<input
						type="text"
						id="layerName"
						name="layerName"
						class="input-bordered input"
						placeholder="My Imported Layer"
						required
					/>
				</div>
			{:else}
				<!-- Select Existing Layer -->
				<div class="form-control">
					<label class="label" for="layerId">
						<span class="label-text">Select Layer *</span>
					</label>
					<select id="layerId" name="layerId" class="select-bordered select" required>
						<option value="">-- Select a layer --</option>
						{#each data.layers as layer}
							<option value={layer.id}>
								{layer.name} ({layer.geometryType})
							</option>
						{/each}
					</select>
				</div>

				<!-- Replace Option -->
				<div class="form-control">
					<label class="flex cursor-pointer items-center gap-2">
						<input type="checkbox" name="replace" value="true" class="checkbox" />
						<span class="label-text">Replace existing features (delete all first)</span>
					</label>
				</div>
			{/if}

			<div class="card-actions justify-end pt-4">
				<a href="/{data.tenant.slug}/layers" class="btn btn-ghost">Cancel</a>
				<button type="submit" class="btn gap-2 btn-primary" disabled={!selectedFile}>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
						/>
					</svg>
					Import
				</button>
			</div>
		</div>
	</form>

	<!-- Supported Formats -->
	<div class="card bg-base-100 shadow-sm">
		<div class="card-body">
			<h2 class="card-title text-sm">Supported Formats</h2>
			<div class="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="flex items-start gap-3">
					<div class="mt-1 badge badge-sm badge-success">Supported</div>
					<div>
						<p class="font-medium">GeoJSON</p>
						<p class="text-xs text-base-content/60">.json, .geojson files</p>
					</div>
				</div>
				<div class="flex items-start gap-3">
					<div class="mt-1 badge badge-ghost badge-sm">Coming Soon</div>
					<div>
						<p class="font-medium">Shapefile</p>
						<p class="text-xs text-base-content/60">.shp, .dbf, .prj files</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
