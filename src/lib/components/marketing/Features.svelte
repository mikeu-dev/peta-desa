<script lang="ts">
	import {
		ShieldCheck,
		MousePointer2,
		Database,
		Globe,
		BarChart3,
		Smartphone,
		ArrowRight
	} from 'lucide-svelte';

	const features = [
		{
			title: 'Akurasi Data Spasial',
			desc: 'Pengolahan data geografis standar industri dengan integrasi PostGIS dan GeoServer untuk presisi maksimal.',
			icon: Globe,
			color: 'text-primary',
			bg: 'bg-primary/10'
		},
		{
			title: 'Keamanan Enterprise',
			desc: 'Proteksi data multi-tenant yang ketat, enkripsi kunci API, dan sistem audit log yang komprehensif.',
			icon: ShieldCheck,
			color: 'text-success',
			bg: 'bg-success/10'
		},
		{
			title: 'Analytics Real-time',
			desc: 'Pantau penggunaan resource, tren data, dan interaksi publik melalui dashboard analitik interaktif.',
			icon: BarChart3,
			color: 'text-secondary',
			bg: 'bg-secondary/10'
		},
		{
			title: 'Manajemen Layer Mudah',
			desc: 'Import GeoJSON dengan sekali klik, atur simbologi visual, dan publikasikan ke publik secara instan.',
			icon: Database,
			color: 'text-warning',
			bg: 'bg-warning/10'
		},
		{
			title: 'Interaksi Publik',
			desc: 'Bagikan informasi desa melalui peta publik yang responsif dan dapat di-embed di situs web manapun.',
			icon: MousePointer2,
			color: 'text-info',
			bg: 'bg-info/10'
		},
		{
			title: 'Akses Mobile',
			desc: 'Akses dan kelola data spasial Anda dari mana saja dengan antarmuka yang dioptimalkan untuk perangkat seluler.',
			icon: Smartphone,
			color: 'text-error',
			bg: 'bg-error/10'
		}
	];
</script>

<section id="features" class="px-4 py-24">
	<div class="mx-auto max-w-7xl">
		<div class="mb-16 flex flex-col items-end justify-between gap-8 lg:flex-row">
			<div class="max-w-2xl space-y-4">
				<div class="badge badge-outline py-3 font-bold tracking-widest uppercase badge-primary">
					Fitur Utama
				</div>
				<h2 class="font-heading text-3xl font-bold md:text-5xl">
					Solusi Digitalisasi Spasial Tanpa Batas
				</h2>
				<p class="text-lg text-base-content/60">
					Kami menyediakan infrastruktur GIS yang matang agar Anda bisa fokus pada pembangunan desa,
					bukan pada kerumitan server geospasial.
				</p>
			</div>
			<a href="/register" class="btn px-8 btn-primary"
				>Mulai Sekarang <ArrowRight class="size-4" /></a
			>
		</div>

		<div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
			{#each features as feature}
				<div
					class="group rounded-3xl border border-base-200 bg-base-100 p-8 transition-all duration-300 hover:border-primary/30 hover:shadow-xl"
				>
					<div
						class="{feature.bg} {feature.color} mb-6 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110"
					>
						<feature.icon class="size-7" />
					</div>
					<h3 class="mb-3 text-xl font-bold">{feature.title}</h3>
					<p class="text-sm leading-relaxed text-base-content/60">
						{feature.desc}
					</p>
				</div>
			{/each}
		</div>
	</div>
</section>
