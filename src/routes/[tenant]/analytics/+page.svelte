<script lang="ts">
	import type { PageData } from './$types';
	import {
		Database,
		Layers,
		MousePointer2,
		HardDrive,
		TrendingUp,
		Users as UsersIcon,
		ArrowRight,
		MessageSquare,
		AlertTriangle,
		Shapes
	} from 'lucide-svelte';

	let { data } = $props<{ data: PageData }>();

	const stats = $derived(data.stats);
	const layerStats = $derived(data.layerStats);
	const activityTrend = $derived(data.activityTrend);
	const reportStats = $derived(data.reportStats || []);
	const geometryStats = $derived(data.geometryStats || []);

	const storagePercentage = $derived(
		Math.min(100, (stats.usedStorageMb / stats.maxStorageMb) * 100)
	);

	function getDayName(dateStr: string) {
		const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
		return days[new Date(dateStr).getDay()];
	}
</script>

<svelte:head>
	<title>Analytics - {data.tenant?.name || 'Dashboard'}</title>
</svelte:head>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-bold">Usage Analytics</h1>
		<p class="text-base-content/60">Comprehensive overview of your tenant resources and activity</p>
	</div>

	<!-- Top Stats Overview -->
	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body p-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium tracking-wider text-base-content/60 uppercase">Layers</p>
						<p class="mt-1 text-3xl font-bold">{stats.totalLayers}</p>
					</div>
					<div class="rounded-xl bg-primary/10 p-3 text-primary">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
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
					</div>
				</div>
				<div class="mt-4 flex items-center text-xs font-medium text-success">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="mr-1 h-3 w-3"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
						/>
					</svg>
					Active resources
				</div>
			</div>
		</div>

		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body p-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium tracking-wider text-base-content/60 uppercase">
							Features
						</p>
						<p class="mt-1 text-3xl font-bold">{stats.totalFeatures.toLocaleString()}</p>
					</div>
					<div class="rounded-xl bg-secondary/10 p-3 text-secondary">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
							/>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
							/>
						</svg>
					</div>
				</div>
				<div class="mt-4 flex items-center text-xs font-medium opacity-60">Spatial data points</div>
			</div>
		</div>

		<div class="card border border-base-200 bg-base-100 shadow-sm lg:col-span-2">
			<div class="card-body p-6">
				<div class="mb-4 flex items-center justify-between">
					<div>
						<p class="text-sm font-medium tracking-wider text-base-content/60 uppercase">
							Storage Usage
						</p>
						<div class="mt-1 flex items-baseline gap-2">
							<p class="text-3xl font-bold">{stats.usedStorageMb.toFixed(2)} MB</p>
							<p class="text-sm opacity-50">of {stats.maxStorageMb} MB limit</p>
						</div>
					</div>
					<div class="rounded-xl bg-accent/10 p-3 text-accent">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
							/>
						</svg>
					</div>
				</div>
				<progress class="progress w-full progress-accent" value={storagePercentage} max="100"
				></progress>
				<div
					class="mt-2 flex justify-between text-[10px] font-bold tracking-widest uppercase opacity-50"
				>
					<span>0%</span>
					<span>{storagePercentage.toFixed(1)}% Used</span>
					<span>100%</span>
				</div>
			</div>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
		<!-- Activity Trends -->
		<div class="card border border-base-200 bg-base-100 shadow-sm lg:col-span-2">
			<div class="card-body p-6">
				<h3 class="mb-6 flex items-center gap-2 text-lg font-bold">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
						/>
					</svg>
					Recent Activity Trends
				</h3>

				<div class="flex h-48 items-end justify-between gap-2 pt-4">
					{#each activityTrend as day}
						<div class="group relative flex flex-1 flex-col items-center">
							<div
								class="relative w-full rounded-t-lg bg-primary/20 transition-all hover:bg-primary"
								style="height: {Math.max(
									10,
									(day.count /
										Math.max(...activityTrend.map((d: { count: number }) => d.count), 1)) *
										100
								)}%"
							>
								<div
									class="absolute -top-10 left-1/2 z-10 -translate-x-1/2 rounded bg-neutral px-2 py-1 text-xs whitespace-nowrap text-neutral-content opacity-0 transition-opacity group-hover:opacity-100"
								>
									{day.count} actions
								</div>
							</div>
							<div class="mt-4 rotate-45 text-[10px] font-bold uppercase opacity-50 sm:rotate-0">
								{getDayName(day.date)}
							</div>
						</div>
					{:else}
						<div class="w-full h-full flex items-center justify-center text-base-content/30 italic">
							No activity data available for the last 7 days
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Top Layers -->
		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body p-6">
				<h3 class="mb-6 flex items-center gap-2 text-lg font-bold">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5 text-secondary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
						/>
					</svg>
					Top Layers by Features
				</h3>

				<div class="space-y-4">
					{#each layerStats.slice(0, 5) as layer}
						<div class="flex items-center justify-between gap-4">
							<div class="flex min-w-0 flex-col">
								<span class="truncate text-sm font-medium">{layer.layerName}</span>
								<span class="text-[10px] tracking-tighter uppercase opacity-50"
									>ID: {layer.layerId.split('-')[0]}...</span
								>
							</div>
							<div class="badge badge-ghost font-mono text-xs">
								{layer.featureCount}
							</div>
						</div>
					{:else}
						<div class="text-center py-8 text-base-content/30 italic">No layers found</div>
					{/each}
				</div>

				<div class="mt-8 border-t border-base-200 pt-4">
					<a
						href="/{data.tenant.slug}/layers"
						class="btn btn-block justify-between btn-ghost btn-sm"
					>
						Manage all layers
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
					</a>
				</div>
			</div>
		</div>
	</div>

	<!-- NEW: Phase 8 Analytics Sections -->
	<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
		<!-- Public Reports Distribution -->
		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body p-6">
				<div class="mb-6 flex items-center justify-between">
					<h3 class="flex items-center gap-2 text-lg font-bold">
						<MessageSquare class="size-5 text-accent" />
						Laporan Masyarakat
					</h3>
					<div class="badge badge-outline font-bold badge-accent">BY CATEGORY</div>
				</div>

				<div class="space-y-5">
					{#each reportStats as stat}
						<div class="space-y-1">
							<div class="flex justify-between text-xs font-bold uppercase">
								<span>{stat.category.replace('_', ' ')}</span>
								<span class="opacity-60">{stat.count} Laporan</span>
							</div>
							<progress
								class="progress w-full progress-accent"
								value={stat.count}
								max={Math.max(...reportStats.map((s: any) => s.count), 1)}
							></progress>
						</div>
					{:else}
						<div class="py-12 text-center opacity-30 italic text-sm">
							Belum ada data laporan masuk
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- GIS Data Composition -->
		<div class="card border border-base-200 bg-base-100 shadow-sm">
			<div class="card-body p-6">
				<div class="mb-6 flex items-center justify-between">
					<h3 class="flex items-center gap-2 text-lg font-bold">
						<Shapes class="size-5 text-secondary" />
						Komposisi Data Spasial
					</h3>
					<div class="badge badge-outline font-bold badge-secondary">BY GEOMETRY</div>
				</div>

				<div class="grid grid-cols-2 gap-4">
					{#each geometryStats as stat}
						<div
							class="flex flex-col items-center justify-center rounded-2xl bg-base-200/50 p-4 text-center"
						>
							<div class="text-2xl font-black text-secondary">{stat.count}</div>
							<div class="mt-1 text-[10px] font-bold uppercase opacity-60">
								{stat.type.replace('MULTI', '')}
							</div>
						</div>
					{:else}
						<div class="col-span-2 py-12 text-center opacity-30 italic text-sm">
							Belum ada data spasial
						</div>
					{/each}
				</div>

				<div class="mt-auto flex items-center gap-3 pt-6">
					<div class="flex h-2 flex-1 overflow-hidden rounded-full bg-base-300">
						{#each geometryStats as stat, i}
							<div
								class="h-full {['bg-primary', 'bg-secondary', 'bg-accent'][i % 3]}"
								style="width: {(stat.count /
									geometryStats.reduce((a: any, b: any) => a + b.count, 0)) *
									100}%"
							></div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
