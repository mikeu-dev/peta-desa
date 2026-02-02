<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>System Maintenance - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<a href="/admin/settings" class="btn btn-circle btn-ghost btn-sm" aria-label="Back to Settings">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		<div>
			<h1 class="text-2xl font-bold">System Maintenance</h1>
			<p class="text-sm text-base-content/60">Operations, backups, and logs</p>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- System Health -->
		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">System Health</h2>
				<div class="stats w-full stats-vertical border border-base-200 shadow-sm">
					<div class="stat">
						<div class="stat-title">Database Status</div>
						<div class="stat-value flex items-center gap-2 text-lg text-success">
							<span class="badge badge-xs badge-success"></span> Connected
						</div>
						<div class="stat-desc">PostgreSQL v15.4</div>
					</div>

					<div class="stat">
						<div class="stat-title">Storage Usage</div>
						<div class="stat-value text-lg">45%</div>
						<div class="stat-desc">21GB / 50GB Used</div>
						<progress class="progress mt-2 w-full progress-primary" value="45" max="100"></progress>
					</div>
				</div>
			</div>
		</div>

		<!-- Actions -->
		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">Operations</h2>

				<div class="space-y-4">
					<button class="btn w-full justify-between btn-outline">
						<span class="flex items-center gap-2">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								><path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
								/></svg
							>
							Backup Database
						</span>
						<span class="badge badge-sm">Safe</span>
					</button>

					<button class="btn w-full justify-between btn-outline">
						<span class="flex items-center gap-2">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								><path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
								/></svg
							>
							Clear System Cache
						</span>
						<span class="badge badge-sm">Low Risk</span>
					</button>

					<button
						class="btn w-full justify-between text-error btn-outline hover:border-error hover:bg-error/10"
					>
						<span class="flex items-center gap-2">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								><path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
								/></svg
							>
							Restart Services
						</span>
						<span class="badge badge-outline badge-sm badge-error">Downtime</span>
					</button>
				</div>
			</div>
		</div>
	</div>
</div>
