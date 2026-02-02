<script lang="ts">
	import { Check } from 'lucide-svelte';

	interface Plan {
		name: string;
		price: string;
		description: string;
		features: string[];
		cta: string;
		highlight?: boolean;
	}

	const plans: Plan[] = [
		{
			name: 'Trial',
			price: 'Rp 0',
			description: 'Cocok untuk mencoba fitur dasar PetaDesa.',
			features: [
				'Hingga 3 Layer Peta',
				'Maksimum 500 Fitur',
				'Akses Dashboard Desa',
				'Import GeoJSON',
				'Peta Publik Terbatas'
			],
			cta: 'Mulai Trial'
		},
		{
			name: 'Professional',
			price: 'Rp 450k',
			description: 'Ideal untuk Desa Digital dengan kebutuhan aktif.',
			features: [
				'Hingga 15 Layer Peta',
				'Maksimum 10.000 Fitur',
				'Custom Branding & Logo',
				'Advanced RBAC (Peran Kustom)',
				'Analytics Penggunaan',
				'Dukungan Email Prioritas'
			],
			cta: 'Pilih Pro',
			highlight: true
		},
		{
			name: 'Enterprise',
			price: 'Konsultasi',
			description: 'Solusi lengkap untuk skala Kabupaten/Kota.',
			features: [
				'Layer & Fitir Unlimited',
				'Akses Full REST API',
				'Integrasi Webhooks',
				'Pemandu Implementasi SDK',
				'SLA 99.9% uptime',
				'Manager Akun Khusus'
			],
			cta: 'Hubungi Kami'
		}
	];
</script>

<section id="pricing" class="bg-base-200 px-4 py-24">
	<div class="mx-auto max-w-7xl">
		<div class="mb-16 space-y-4 text-center">
			<h2 class="font-heading text-3xl font-bold md:text-5xl">Paket Langganan</h2>
			<p class="mx-auto max-w-2xl text-base-content/60">
				Pilih paket yang paling sesuai dengan kebutuhan digitalisasi desa Anda. Biaya transparan
				tanpa biaya tersembunyi.
			</p>
		</div>

		<div class="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
			{#each plans as plan}
				<div
					class="group card bg-base-100 transition-all duration-300 hover:-translate-y-2 {plan.highlight
						? 'z-10 scale-105 border-2 border-primary shadow-xl'
						: 'border border-base-300 shadow-sm'}"
				>
					<div class="card-body p-8">
						{#if plan.highlight}
							<div class="absolute top-4 right-4 badge animate-pulse badge-primary">
								Paling Populer
							</div>
						{/if}

						<h3 class="mb-2 text-xl font-bold">{plan.name}</h3>
						<div class="mb-4 flex items-baseline gap-1">
							<span class="text-4xl font-black text-primary">{plan.price}</span>
							{#if plan.price !== 'Konsultasi'}
								<span class="text-sm opacity-50">/ bulan</span>
							{/if}
						</div>
						<p class="mb-8 h-10 text-sm text-base-content/60">{plan.description}</p>

						<div class="mb-8 space-y-4">
							{#each plan.features as feature}
								<div class="flex items-center gap-3 text-sm">
									<div class="rounded-full bg-primary/10 p-0.5 text-primary">
										<Check class="size-4" />
									</div>
									<span>{feature}</span>
								</div>
							{/each}
						</div>

						<a
							href="/register"
							class="btn btn-block {plan.highlight ? 'btn-primary' : 'btn-outline'} "
						>
							{plan.cta}
						</a>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>
