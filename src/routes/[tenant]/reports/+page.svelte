<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import {
		AlertTriangle,
		CheckCircle2,
		Clock,
		MoreHorizontal,
		MapPin,
		Info,
		ChevronRight,
		ExternalLink
	} from 'lucide-svelte';

	let { data, form } = $props();

	let selectedReport = $state<any>(null);
	let isEditModalOpen = $state(false);

	const tenant = $derived(data.tenant);
	const reports = $derived(data.reports || []);

	function openEdit(report: any) {
		selectedReport = { ...report };
		isEditModalOpen = true;
	}

	function closeModals() {
		selectedReport = null;
		isEditModalOpen = false;
	}

	const statusColors: Record<string, string> = {
		pending: 'badge-warning',
		investigated: 'badge-info',
		resolved: 'badge-success',
		rejected: 'badge-error'
	};

	const statusLabels: Record<string, string> = {
		pending: 'Menunggu',
		investigated: 'Diproses',
		resolved: 'Selesai',
		rejected: 'Ditolak'
	};
</script>

<svelte:head>
	<title>Laporan Masyarakat - {tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold">Laporan Masyarakat</h1>
			<p class="text-base-content/60">Kelola aduan dan masukan dari warga Desa</p>
		</div>
		<div class="stats h-16 border border-base-200 bg-base-100 shadow-sm">
			<div class="stat py-2">
				<div class="stat-title text-[10px] font-bold uppercase">Total Laporan</div>
				<div class="stat-value text-xl">{reports.length}</div>
			</div>
			<div class="stat py-2">
				<div class="stat-title text-[10px] font-bold uppercase">Menunggu</div>
				<div class="stat-value text-xl text-warning">
					{reports.filter((r: any) => r.status === 'pending').length}
				</div>
			</div>
		</div>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			<span>{form.message}</span>
		</div>
	{/if}

	<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
		{#each reports as report}
			<div class="card border border-base-200 bg-base-100 shadow-sm transition-all hover:shadow-md">
				<div class="card-body p-5">
					<div class="mb-2 flex items-start justify-between">
						<div
							class="badge {statusColors[
								report.status
							]} badge-sm font-bold tracking-wider uppercase"
						>
							{statusLabels[report.status]}
						</div>
						<div class="font-mono text-[10px] opacity-40">
							#{report.id.slice(0, 8)}
						</div>
					</div>

					<h3 class="mb-1 text-lg leading-tight font-bold">{report.category}</h3>
					<p class="mb-4 line-clamp-3 min-h-[4.5rem] text-sm text-base-content/70">
						{report.description}
					</p>

					<div class="mt-auto flex flex-col gap-2">
						<div class="flex items-center gap-2 text-xs opacity-60">
							<Clock class="size-3" />
							<span>{new Date(report.createdAt).toLocaleDateString()}</span>
						</div>
						<div class="flex items-center gap-2 text-xs opacity-60">
							<MapPin class="size-3" />
							<span class="truncate">
								{report.geom.coordinates[1].toFixed(6)}, {report.geom.coordinates[0].toFixed(6)}
							</span>
						</div>
					</div>

					<div class="mt-4 card-actions justify-end border-t border-base-200 pt-4">
						<a
							href="/{tenant.slug}/map?lat={report.geom.coordinates[1]}&lng={report.geom
								.coordinates[0]}&zoom=18"
							target="_blank"
							class="btn gap-1 btn-ghost btn-xs"
						>
							<ExternalLink class="size-3" />
							Lihat di Peta
						</a>
						<button class="btn btn-xs btn-primary" onclick={() => openEdit(report)}>
							Kelola
						</button>
					</div>
				</div>
			</div>
		{:else}
			<div
				class="col-span-full py-20 text-center bg-base-100 rounded-3xl border-2 border-dashed border-base-300"
			>
				<Info class="size-12 mx-auto opacity-20 mb-4" />
				<h3 class="font-bold text-lg opacity-40">Belum ada laporan masuk</h3>
				<p class="text-sm opacity-30 mt-1">Laporan dari warga akan muncul di sini</p>
			</div>
		{/each}
	</div>
</div>

<!-- Manage Report Modal -->
{#if isEditModalOpen && selectedReport}
	<div class="modal-open modal">
		<div class="modal-box max-w-lg">
			<h3 class="mb-4 text-lg font-bold">Kelola Laporan</h3>

			<div class="mb-6 space-y-2 rounded-2xl bg-base-200 p-4">
				<div class="flex justify-between">
					<span class="text-xs font-bold uppercase opacity-40">Pelapor</span>
					<span class="text-sm font-medium">{selectedReport.reporterName || 'Anonim'}</span>
				</div>
				<div class="flex justify-between">
					<span class="text-xs font-bold uppercase opacity-40">Kontak</span>
					<span class="text-sm font-medium">{selectedReport.reporterContact || '-'}</span>
				</div>
				<div class="divider my-1"></div>
				<p class="text-sm italic">"{selectedReport.description}"</p>
			</div>

			<form
				method="post"
				action="?/updateStatus"
				use:enhance={() => {
					return async ({ result }) => {
						if (result.type === 'success') closeModals();
					};
				}}
				class="space-y-4"
			>
				<input type="hidden" name="reportId" value={selectedReport.id} />

				<div class="form-control">
					<label class="label pt-0"><span class="label-text font-bold">Update Status</span></label>
					<div class="grid grid-cols-2 gap-2">
						{#each Object.entries(statusLabels) as [val, label]}
							<label
								class="label cursor-pointer justify-start gap-3 rounded-xl border p-3 transition-all hover:bg-base-200 {selectedReport.status ===
								val
									? 'border-primary bg-primary/5'
									: 'border-base-300'}"
							>
								<input
									type="radio"
									name="status"
									value={val}
									class="radio radio-sm radio-primary"
									checked={selectedReport.status === val}
								/>
								<span class="text-sm font-medium">{label}</span>
							</label>
						{/each}
					</div>
				</div>

				<div class="form-control">
					<label class="label"
						><span class="label-text font-bold">Catatan Admin (Internal)</span></label
					>
					<textarea
						name="adminNotes"
						class="textarea-bordered textarea h-24"
						placeholder="Tambahkan catatan proses penanganan laporan..."
						value={selectedReport.adminNotes || ''}
					></textarea>
				</div>

				<div class="modal-action">
					<button type="button" class="btn btn-ghost" onclick={closeModals}>Batal</button>
					<button type="submit" class="btn btn-primary">Simpan Perubahan</button>
				</div>
			</form>
		</div>
	</div>
{/if}
