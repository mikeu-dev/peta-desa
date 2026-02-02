<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	let { data, form }: { data: PageServerData; form: any } = $props();
</script>

<svelte:head>
	<title>Create Layer - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/admin">Dashboard</a></li>
			<li><a href="/admin/layers">Layers</a></li>
			<li>Create</li>
		</ul>
	</div>

	<div>
		<h1 class="text-3xl font-bold">Create New Layer</h1>
		<p class="text-base-content/60">Add a new GIS layer</p>
	</div>

	{#if form?.message}
		<div class="alert alert-error">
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
			<span>{form.message}</span>
		</div>
	{/if}

	<div class="card max-w-2xl bg-base-100 shadow-sm">
		<div class="card-body">
			<form method="post" use:enhance class="space-y-4">
				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="name">
							<span class="label-text">Layer Name *</span>
						</label>
						<input
							type="text"
							id="name"
							name="name"
							placeholder="Batas Desa"
							class="input-bordered input"
							required
							value={form?.data?.name ?? ''}
						/>
					</div>

					<div class="form-control">
						<label class="label" for="slug">
							<span class="label-text">Slug *</span>
						</label>
						<input
							type="text"
							id="slug"
							name="slug"
							placeholder="batas-desa"
							class="input-bordered input"
							required
							pattern="[a-z0-9-]+"
							value={form?.data?.slug ?? ''}
						/>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="tenantId">
							<span class="label-text">Tenant *</span>
						</label>
						<select id="tenantId" name="tenantId" class="select-bordered select" required>
							<option value="">Select Tenant</option>
							{#each data.tenants as tenant}
								<option value={tenant.id}>{tenant.name}</option>
							{/each}
						</select>
					</div>

					<div class="form-control">
						<label class="label" for="geometryType">
							<span class="label-text">Geometry Type *</span>
						</label>
						<select id="geometryType" name="geometryType" class="select-bordered select" required>
							<option value="POINT">Point</option>
							<option value="LINESTRING">Line</option>
							<option value="POLYGON">Polygon</option>
							<option value="MULTIPOINT">Multi Point</option>
							<option value="MULTILINESTRING">Multi Line</option>
							<option value="MULTIPOLYGON">Multi Polygon</option>
						</select>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="srid">
							<span class="label-text">SRID</span>
						</label>
						<input type="number" id="srid" name="srid" value="4326" class="input-bordered input" />
						<label class="label" for="srid">
							<span class="label-text-alt">Coordinate reference system (default: WGS84)</span>
						</label>
					</div>

					<div class="form-control">
						<label class="label" for="villageId">
							<span class="label-text">Village (Optional)</span>
						</label>
						<select id="villageId" name="villageId" class="select-bordered select">
							<option value="">All Villages</option>
							{#each data.villages as village}
								<option value={village.id}>{village.name}</option>
							{/each}
						</select>
					</div>
				</div>

				<div class="form-control">
					<label class="label cursor-pointer justify-start gap-3">
						<input type="checkbox" name="isPublic" value="true" class="checkbox checkbox-primary" />
						<span class="label-text">Public Layer - Allow public access to this layer</span>
					</label>
				</div>

				<div class="form-control">
					<label class="label cursor-pointer justify-start gap-3">
						<input
							type="checkbox"
							name="isVersioned"
							value="true"
							class="checkbox checkbox-primary"
							checked
						/>
						<span class="label-text">Enable Versioning - Track changes to features</span>
					</label>
				</div>

				<div class="divider"></div>

				<div class="flex justify-end gap-3">
					<a href="/admin/layers" class="btn btn-ghost">Cancel</a>
					<button type="submit" class="btn gap-2 btn-primary">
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
								d="M12 4v16m8-8H4"
							/>
						</svg>
						Create Layer
					</button>
				</div>
			</form>
		</div>
	</div>
</div>
