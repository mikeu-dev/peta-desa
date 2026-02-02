<script lang="ts">
	import type { PageData } from './$types';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	/* Icons removed to use SVG directly */

	let { data } = $props<{ data: PageData }>();

	const logs = $derived(data.logs);
	const pagination = $derived(data.pagination);
	const filters = $derived(data.filters);

	let searchTerm = $state(filters.search);
	let actionFilter = $state(filters.action);
	let entityFilter = $state(filters.entity);

	function applyFilters() {
		const url = new URL(location.href);
		if (searchTerm) url.searchParams.set('search', searchTerm);
		else url.searchParams.delete('search');

		if (actionFilter) url.searchParams.set('action', actionFilter);
		else url.searchParams.delete('action');

		if (entityFilter) url.searchParams.set('entity', entityFilter);
		else url.searchParams.delete('entity');

		url.searchParams.set('page', '1');
		goto(url.toString());
	}

	function goToPage(p: number) {
		const url = new URL(location.href);
		url.searchParams.set('page', p.toString());
		goto(url.toString());
	}

	function formatAction(action: string) {
		const colors: Record<string, string> = {
			CREATE: 'badge-success',
			UPDATE: 'badge-info',
			DELETE: 'badge-error',
			IMPORT: 'badge-primary',
			EXPORT: 'badge-secondary',
			PUBLISH: 'badge-accent',
			LOGIN: 'badge-ghost'
		};
		return colors[action] || 'badge-ghost';
	}
</script>

<svelte:head>
	<title>Audit Logs - {data.tenant?.name || 'Settings'}</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-3xl font-bold">Audit Logs</h1>
			<p class="text-base-content/60">Track all activities and system changes</p>
		</div>
	</div>

	<!-- Filters -->
	<div class="card border border-base-200 bg-base-100 shadow-sm">
		<div class="card-body p-4">
			<div class="flex flex-wrap items-end gap-4">
				<div class="form-control max-w-md grow">
					<label class="label pt-0" for="search">
						<span class="label-text font-medium">Search</span>
					</label>
					<div class="relative">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-50"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							/>
						</svg>
						<input
							type="text"
							id="search"
							placeholder="Search in logs..."
							class="input-bordered input w-full pl-10"
							bind:value={searchTerm}
							onkeydown={(e) => e.key === 'Enter' && applyFilters()}
						/>
					</div>
				</div>

				<div class="form-control w-full sm:w-40">
					<label class="label pt-0" for="action">
						<span class="label-text font-medium">Action</span>
					</label>
					<select
						id="action"
						class="select-bordered select"
						bind:value={actionFilter}
						onchange={applyFilters}
					>
						<option value="">All Actions</option>
						<option value="CREATE">Create</option>
						<option value="UPDATE">Update</option>
						<option value="DELETE">Delete</option>
						<option value="IMPORT">Import</option>
						<option value="PUBLISH">Publish</option>
						<option value="LOGIN">Login</option>
					</select>
				</div>

				<div class="form-control w-full sm:w-40">
					<label class="label pt-0" for="entity">
						<span class="label-text font-medium">Entity</span>
					</label>
					<select
						id="entity"
						class="select-bordered select"
						bind:value={entityFilter}
						onchange={applyFilters}
					>
						<option value="">All Entities</option>
						<option value="LAYER">Layer</option>
						<option value="FEATURE">Feature</option>
						<option value="USER">User</option>
						<option value="ROLE">Role</option>
						<option value="SETTING">Setting</option>
					</select>
				</div>

				<button class="btn btn-primary" onclick={applyFilters}>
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
							d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
						/>
					</svg>
					Apply
				</button>
			</div>
		</div>
	</div>

	<!-- Logs Table -->
	<div class="overflow-x-auto rounded-box border border-base-200 bg-base-100 shadow-sm">
		<table class="table table-zebra">
			<thead>
				<tr class="bg-base-200/50">
					<th>Event</th>
					<th>User</th>
					<th>Details</th>
					<th>Timestamp</th>
					<th class="text-right">IP Address</th>
				</tr>
			</thead>
			<tbody>
				{#each logs as log}
					<tr>
						<td>
							<div class="flex flex-col gap-1">
								<div class="badge badge-sm font-bold {formatAction(log.action)}">
									{log.action}
								</div>
								<span class="font-mono text-xs uppercase opacity-60">{log.entity}</span>
							</div>
						</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="placeholder avatar">
									<div class="w-6 rounded-full bg-neutral text-neutral-content">
										<span class="text-[10px]">{log.userName?.charAt(0) || '?'}</span>
									</div>
								</div>
								<div class="flex flex-col">
									<span class="text-sm font-medium">{log.userName || 'System'}</span>
									<span class="text-xs opacity-50">{log.userEmail || ''}</span>
								</div>
							</div>
						</td>
						<td>
							<div class="max-w-xs overflow-hidden">
								<p class="truncate font-mono text-xs" title={JSON.stringify(log.metadata)}>
									{JSON.stringify(log.metadata)}
								</p>
								{#if log.entityId}
									<span class="text-[10px] opacity-40">ID: {log.entityId}</span>
								{/if}
							</div>
						</td>
						<td>
							<div class="flex items-center gap-1 text-xs opacity-70">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-3 w-3"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
								{new Date(log.createdAt).toLocaleString('id-ID')}
							</div>
						</td>
						<td class="text-right font-mono text-xs opacity-60">
							{log.ipAddress || '--'}
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="5" class="py-12 text-center text-base-content/40">
							<div class="flex flex-col items-center gap-2">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-12 w-12 opacity-10"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
								<span>No audit logs found matching your filters</span>
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<!-- Pagination -->
	{#if pagination.totalPages > 1}
		<div
			class="flex items-center justify-between rounded-lg border border-base-200 bg-base-100 p-4"
		>
			<div class="text-sm opacity-60">
				Showing <span class="font-medium">{logs.length}</span> of
				<span class="font-medium">{pagination.total}</span> entries
			</div>
			<div class="join">
				<button
					class="btn join-item btn-sm"
					disabled={pagination.page <= 1}
					onclick={() => goToPage(pagination.page - 1)}
					aria-label="Previous Page"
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
				</button>
				<button class="no-animation btn join-item bg-base-200 btn-sm">
					Page {pagination.page} of {pagination.totalPages}
				</button>
				<button
					class="btn join-item btn-sm"
					disabled={pagination.page >= pagination.totalPages}
					onclick={() => goToPage(pagination.page + 1)}
					aria-label="Next Page"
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
							d="M9 5l7 7-7 7"
						/>
					</svg>
				</button>
			</div>
		</div>
	{/if}
</div>
