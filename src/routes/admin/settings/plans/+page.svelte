<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let isCreateModalOpen = $state(false);

	// Simple formatting for boolean
	function boolIcon(val: boolean) {
		return val ? '✅' : '❌';
	}
</script>

<svelte:head>
	<title>Subscription Plans - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-4">
			<a
				href="/admin/settings"
				class="btn btn-circle btn-ghost btn-sm"
				aria-label="Back to Settings"
			>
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
						d="M15 19l-7-7 7-7"
					/>
				</svg>
			</a>
			<div>
				<h1 class="text-2xl font-bold">Subscription Plans</h1>
				<p class="text-sm text-base-content/60">Manage pricing tiers and resource limits</p>
			</div>
		</div>
		<button class="btn gap-2 btn-primary" onclick={() => (isCreateModalOpen = true)}>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			Add New Plan
		</button>
	</div>

	<!-- Plans List -->
	<div class="card border border-base-200 bg-base-100 shadow-sm">
		<div class="overflow-x-auto">
			<table class="table">
				<thead>
					<tr>
						<th>Name</th>
						<th>Users</th>
						<th>Villages (Desa)</th>
						<th>Layers</th>
						<th>Storage (MB)</th>
						<th>Public Map</th>
						<th class="text-right">Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each data.plans as plan}
						<tr class="hover">
							<td class="font-bold">{plan.name}</td>
							<td>{plan.maxUsers}</td>
							<td>{plan.maxDesa}</td>
							<td>{plan.maxLayers}</td>
							<td>{plan.maxStorageMb} MB</td>
							<td>{boolIcon(plan.allowPublicMap)}</td>
							<td class="text-right">
								<form method="POST" action="?/delete" use:enhance class="inline">
									<input type="hidden" name="id" value={plan.id} />
									<button
										type="submit"
										class="btn text-error btn-ghost btn-xs"
										onclick={(e) => {
											if (!confirm('Are you sure you want to delete this plan?'))
												e.preventDefault();
										}}>Delete</button
									>
								</form>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="7" class="text-center py-8 text-base-content/60">
								No plans found. Create one to get started.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- Create Modal -->
<input
	type="checkbox"
	id="create_modal"
	class="modal-toggle"
	checked={isCreateModalOpen}
	onchange={(e) => (isCreateModalOpen = e.currentTarget.checked)}
/>
<div class="modal" role="dialog">
	<div class="modal-box w-11/12 max-w-2xl">
		<h3 class="mb-4 text-lg font-bold">Create New Subscription Plan</h3>

		<form method="POST" action="?/create" use:enhance onsubmit={() => (isCreateModalOpen = false)}>
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="form-control col-span-2">
					<label class="label" for="plan_name"
						><span class="label-text font-bold">Plan Name</span></label
					>
					<input
						type="text"
						id="plan_name"
						name="name"
						placeholder="e.g. Starter, Pro, Enterprise"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<div class="form-control">
					<label class="label" for="max_users"><span class="label-text">Max Users</span></label>
					<input
						type="number"
						id="max_users"
						name="maxUsers"
						value="5"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<div class="form-control">
					<label class="label" for="max_desa"
						><span class="label-text">Max Villages (Desa)</span></label
					>
					<input
						type="number"
						id="max_desa"
						name="maxDesa"
						value="1"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<div class="form-control">
					<label class="label" for="max_layers"><span class="label-text">Max Layers</span></label>
					<input
						type="number"
						id="max_layers"
						name="maxLayers"
						value="10"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<div class="form-control">
					<label class="label" for="max_features"
						><span class="label-text">Max Features (Total)</span></label
					>
					<input
						type="number"
						id="max_features"
						name="maxFeatures"
						value="5000"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<div class="form-control">
					<label class="label" for="max_storage"
						><span class="label-text">Storage Limit (MB)</span></label
					>
					<input
						type="number"
						id="max_storage"
						name="maxStorageMb"
						value="250"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<div class="form-control">
					<label class="label mt-8 cursor-pointer justify-start gap-4">
						<span class="label-text font-bold">Allow Public Maps?</span>
						<input type="checkbox" name="allowPublicMap" class="checkbox checkbox-primary" />
					</label>
				</div>
			</div>

			<div class="modal-action mt-8">
				<button type="button" class="btn" onclick={() => (isCreateModalOpen = false)}>Cancel</button
				>
				<button type="submit" class="btn btn-primary">Create Plan</button>
			</div>
		</form>
	</div>
	<button class="modal-backdrop" onclick={() => (isCreateModalOpen = false)}>Close</button>
</div>
