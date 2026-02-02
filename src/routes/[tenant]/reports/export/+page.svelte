<script lang="ts">
	import type { PageData } from './$types';
	import {
		Map,
		Layers,
		Database,
		MessageSquare,
		Clock,
		FileText,
		Printer,
		Globe,
		MapPin
	} from 'lucide-svelte';

	let { data }: { data: PageData } = $props();
	const { tenant, summary, geometryStats, reportStats, generatedAt } = data;

	function handlePrint() {
		window.print();
	}
</script>

<svelte:head>
	<title>Laporan Desa - {tenant.name}</title>
</svelte:head>

<!-- UI Controls (Hidden on Print) -->
<div class="mb-8 flex items-center justify-between print:hidden">
	<div class="flex items-center gap-2">
		<button class="btn btn-ghost btn-sm" onclick={() => window.history.back()}>Kembali</button>
		<div class="divider divider-horizontal"></div>
		<h1 class="text-xl font-bold">Preview Laporan Desa</h1>
	</div>
	<button class="btn gap-2 btn-primary" onclick={handlePrint}>
		<Printer class="size-4" />
		Cetak Laporan / Simpan PDF
	</button>
</div>

<!-- Report Document -->
<div
	class="mx-auto min-h-[297mm] max-w-[210mm] border border-base-300 bg-white p-[20mm] text-black shadow-xl print:m-0 print:border-none print:p-0 print:shadow-none"
>
	<!-- Document Header -->
	<div class="flex items-start justify-between border-b-2 border-black pb-8">
		<div class="flex items-center gap-6">
			{#if tenant.logoUrl}
				<img src={tenant.logoUrl} alt={tenant.name} class="h-20 w-auto" />
			{:else}
				<div class="flex h-20 w-20 items-center justify-center rounded bg-gray-100">
					<Map class="size-10 opacity-20" />
				</div>
			{/if}
			<div>
				<h1 class="text-3xl font-black tracking-tight uppercase">{tenant.name}</h1>
				<p class="text-lg font-bold text-gray-600">Laporan Statistik & Geospasial Wilayah</p>
				<div class="mt-2 flex items-center gap-4 font-mono text-xs text-gray-400">
					<div class="flex items-center gap-1">
						<Clock class="size-3" />
						<span>DIHASILKAN PADA: {new Date(generatedAt).toLocaleString('id-ID')}</span>
					</div>
					<div class="flex items-center gap-1">
						<Globe class="size-3" />
						<span>portal.petadesa.id/{tenant.slug}</span>
					</div>
				</div>
			</div>
		</div>
		<div class="text-right">
			<div class="inline-block border-2 border-black px-4 py-2 font-black italic">
				RAHASIA NEGERI
			</div>
		</div>
	</div>

	<!-- Executive Summary -->
	<div class="mt-12">
		<h2
			class="mb-6 flex items-center gap-2 text-xl font-bold uppercase underline decoration-2 underline-offset-4"
		>
			<FileText class="size-5" />
			I. Ringkasan Eksekutif
		</h2>
		<div class="grid grid-cols-3 gap-8">
			<div class="border-l-4 border-black pl-4">
				<p class="text-xs font-bold uppercase opacity-60">Total Layer Peta</p>
				<p class="text-4xl font-black">{summary.layers}</p>
				<p class="mt-1 text-[10px] italic">Aset Informasi Digital</p>
			</div>
			<div class="border-l-4 border-black pl-4">
				<p class="text-xs font-bold uppercase opacity-60">Populasi Fitur</p>
				<p class="text-4xl font-black">{summary.features.toLocaleString()}</p>
				<p class="mt-1 text-[10px] italic">Titik/Garis/Area Spasial</p>
			</div>
			<div class="border-l-4 border-black pl-4">
				<p class="text-xs font-bold uppercase opacity-60">Aduan Masyarakat</p>
				<p class="text-4xl font-black">{summary.reports}</p>
				<p class="mt-1 text-[10px] italic">Integrasi Crowdsourcing</p>
			</div>
		</div>
	</div>

	<!-- GIS Composition -->
	<div class="mt-12">
		<h2
			class="mb-6 flex items-center gap-2 text-xl font-bold uppercase underline decoration-2 underline-offset-4"
		>
			<Layers class="size-5" />
			II. Inventarisasi Data Spasial
		</h2>
		<p class="mb-4 text-sm leading-relaxed">
			Distribusi data berdasarkan jenis geometri menunjukkan kepadatan informasi aset sebagai
			berikut:
		</p>
		<table class="w-full border-collapse border border-gray-300">
			<thead>
				<tr class="bg-gray-50 text-xs uppercase">
					<th class="border border-gray-300 p-3 text-left">Jenis Geometri</th>
					<th class="border border-gray-300 p-3 text-right">Jumlah Layer</th>
					<th class="border border-gray-300 p-3 text-left">Visualisasi</th>
				</tr>
			</thead>
			<tbody>
				{#each geometryStats as stat}
					<tr class="text-sm">
						<td class="border border-gray-300 p-3 font-bold">{stat.type.replace('MULTI', '')}</td>
						<td class="border border-gray-300 p-3 text-right font-mono">{stat.count}</td>
						<td class="border border-gray-300 p-3">
							<div class="h-2 bg-gray-100">
								<div
									class="h-full bg-black"
									style="width: {(stat.count / geometryStats.reduce((a, b) => a + b.count, 0)) *
										100}%"
								></div>
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<!-- Community Feedback -->
	<div class="mt-12">
		<h2
			class="mb-6 flex items-center gap-2 text-xl font-bold uppercase underline decoration-2 underline-offset-4"
		>
			<MessageSquare class="size-5" />
			III. Analisis Aspirasi Masyarakat
		</h2>
		<div class="grid grid-cols-2 gap-12">
			<div class="space-y-4">
				{#each reportStats as stat}
					<div class="flex items-center justify-between border-b border-gray-200 pb-2">
						<span class="text-sm font-bold tracking-tight uppercase"
							>{stat.category.replace('_', ' ')}</span
						>
						<span class="font-mono text-sm underline">{stat.count} Laporan</span>
					</div>
				{:else}
					<p class="text-sm italic opacity-40">Tidak ada laporan terekam dalam periode ini.</p>
				{/each}
			</div>
			<div class="flex flex-col justify-center border-l-2 border-dashed border-gray-200 pl-8">
				<p class="text-sm font-bold italic">Catatan Analitis:</p>
				<p class="mt-2 text-xs leading-relaxed text-gray-600">
					Data di atas merupakan representasi partisipasi publik melalui kanal portal warga {tenant.name}.
					Konsentrasi laporan pada kategori tertentu mengindikasikan prioritas kebutuhan pembangunan
					wilayah.
				</p>
			</div>
		</div>
	</div>

	<!-- Report Verification -->
	<div class="mt-20 border-t border-gray-100 pt-8">
		<div class="flex items-end justify-between">
			<div class="font-mono text-[10px] opacity-30">
				ID DOKUMEN: REP-{tenant.id.slice(0, 8).toUpperCase()}-{Date.now()}
			</div>
			<div class="w-48 text-center">
				<p class="mb-12 text-xs font-bold uppercase">Admin Penanggung Jawab</p>
				<div class="mx-auto mb-1 w-32 border-b-2 border-black"></div>
				<p class="text-[10px] italic opacity-60">Tanda tangan & stempel digital</p>
			</div>
		</div>
	</div>
</div>

<style>
	@media print {
		:global(body) {
			background: white !important;
		}
		@page {
			size: A4;
			margin: 20mm;
		}
	}
</style>
