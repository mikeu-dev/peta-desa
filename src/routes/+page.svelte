<script lang="ts">
	import { ArrowRight, Globe, Layers, ShieldCheck, Zap } from 'lucide-svelte';
	import Navbar from '$lib/components/marketing/Navbar.svelte';
	import Hero from '$lib/components/marketing/Hero.svelte';
	import Features from '$lib/components/marketing/Features.svelte';
	import Pricing from '$lib/components/marketing/Pricing.svelte';
	import Footer from '$lib/components/marketing/Footer.svelte';
</script>

<svelte:head>
	<title>PetaDesa - Platform SaaS SIG Desa Terpadu</title>
	<meta
		name="description"
		content="Solusi pemetaan desa modern untuk Indonesia digital. Kelola data spasial, publikasikan peta desa, dan buat keputusan berbasis data."
	/>
</svelte:head>

<div class="flex min-h-screen flex-col bg-base-100">
	<Navbar />

	<main class="flex-grow">
		<Hero />

		<!-- Trust Bar -->
		<div class="overflow-hidden bg-base-200 py-10">
			<div class="mx-auto max-w-7xl px-4">
				<p class="mb-8 text-center text-xs font-bold tracking-[0.3em] uppercase opacity-40">
					Didukung oleh Teknologi Geospasial Terkini
				</p>
				<div
					class="flex flex-wrap items-center justify-center gap-12 opacity-50 grayscale transition-all duration-500 hover:grayscale-0 lg:gap-24"
				>
					<!-- Simulated Partner Logos -->
					<div class="flex items-center gap-2 text-xl font-bold">
						<Globe class="size-6" /> OpenLayers
					</div>
					<div class="flex items-center gap-2 text-xl font-bold">
						<Layers class="size-6" /> GeoServer
					</div>
					<div class="flex items-center gap-2 text-xl font-bold">
						<ShieldCheck class="size-6" /> PostGIS
					</div>
					<div class="flex items-center gap-2 text-xl font-bold">
						<Zap class="size-6" /> SvelteKit
					</div>
				</div>
			</div>
		</div>

		<Features />

		<!-- How it Works / Steps -->
		<section
			id="how-it-works"
			class="relative overflow-hidden bg-neutral py-24 text-neutral-content"
		>
			<div
				class="absolute top-0 right-0 h-full w-1/2 translate-x-1/4 -skew-x-12 bg-primary/5"
			></div>

			<div class="relative z-10 mx-auto max-w-7xl px-4">
				<div class="mb-20 space-y-4 text-center">
					<h2 class="font-heading text-3xl font-bold md:text-5xl">Langkah Mudah Digitalisasi</h2>
					<p class="mx-auto max-w-xl text-neutral-content/60">
						Proses integrasi yang cepat dan efisien untuk membantu desa Anda bertransformasi dalam
						hitungan hari.
					</p>
				</div>

				<div class="grid grid-cols-1 gap-4 px-4 md:grid-cols-4">
					<div class="space-y-6">
						<div
							class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-black text-primary-content"
						>
							1
						</div>
						<h4 class="text-xl font-bold">Registrasi Tenant</h4>
						<p class="text-sm leading-relaxed text-neutral-content/60">
							Daftarkan profil desa atau perwakilan instansi Anda dalam hitungan menit.
						</p>
					</div>
					<div class="hidden items-center justify-center pt-6 opacity-20 md:flex">
						<div class="h-px w-full bg-neutral-content"></div>
					</div>
					<div class="space-y-6">
						<div
							class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-black text-primary-content"
						>
							2
						</div>
						<h4 class="text-xl font-bold">Import Data GIS</h4>
						<p class="text-sm leading-relaxed text-neutral-content/60">
							Unggah file GeoJSON atau Shapefile yang sudah ada ke platform kami.
						</p>
					</div>
					<div class="hidden items-center justify-center pt-6 opacity-20 md:flex">
						<div class="h-px w-full bg-neutral-content"></div>
					</div>
					<div class="space-y-6">
						<div
							class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-black text-primary-content"
						>
							3
						</div>
						<h4 class="text-xl font-bold">Atur Simbologi</h4>
						<p class="text-sm leading-relaxed text-neutral-content/60">
							Sesuaikan tampilan peta dengan editor visual SLD yang intuitif.
						</p>
					</div>
					<div class="hidden items-center justify-center pt-6 opacity-20 md:flex">
						<div class="h-px w-full bg-neutral-content"></div>
					</div>
					<div class="space-y-6">
						<div
							class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-black text-primary-content"
						>
							4
						</div>
						<h4 class="text-xl font-bold">Publikasikan</h4>
						<p class="text-sm leading-relaxed text-neutral-content/60">
							Peta Anda siap diakses publik dan diintegrasikan ke sistem lain.
						</p>
					</div>
				</div>
			</div>
		</section>

		<Pricing />

		<!-- Final CTA -->
		<section class="relative px-4 py-32">
			<div
				class="relative mx-auto max-w-5xl space-y-8 overflow-hidden rounded-[3rem] bg-primary p-12 text-center text-primary-content shadow-2xl md:p-24"
			>
				<div class="absolute -top-12 -right-12 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
				<div class="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-black/10 blur-3xl"></div>

				<h2 class="font-heading text-4xl leading-tight font-black italic md:text-6xl">
					Siap Membangun Masa Depan Desa yang Cerdas?
				</h2>
				<p class="mx-auto max-w-2xl text-lg opacity-90 md:text-xl">
					Bergabunglah dengan ratusan desa lainnya yang telah mendelegasikan infrastruktur pemetaan
					mereka kepada PetaDesa.
				</p>
				<div class="flex flex-col items-center justify-center gap-4 pt-4 sm:flex-row">
					<a href="/register" class="btn rounded-full px-12 btn-lg btn-neutral">Daftar Sekarang</a>
					<a
						href="/map"
						class="btn rounded-full border-white px-12 text-white btn-outline btn-lg hover:bg-white hover:text-primary"
						>Lihat Peta Global</a
					>
				</div>
			</div>
		</section>
	</main>

	<Footer />
</div>

<style>
	:global(html) {
		scroll-behavior: smooth;
	}

	/* Font styling assumes a modern sans-serif like Inter or Outfit is available via Tailwind/Vite */
	:global(.font-heading) {
		font-family: inherit;
		letter-spacing: -0.02em;
	}
</style>
