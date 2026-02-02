<script lang="ts">
	import { ArrowRight, Play, Globe2, Shield, Zap } from 'lucide-svelte';
</script>

<section class="relative overflow-hidden bg-base-100 pt-16 pb-32">
	<!-- Background blobs -->
	<div
		class="absolute top-0 -left-20 h-72 w-72 rounded-full bg-primary/10 opacity-50 blur-3xl"
	></div>
	<div
		class="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-secondary/10 opacity-30 blur-3xl"
	></div>

	<div class="relative z-10 mx-auto max-w-7xl px-4 lg:px-8">
		<div class="flex flex-col items-center gap-16 lg:flex-row">
			<!-- Text Content -->
			<div class="flex-1 space-y-8 text-center lg:text-left">
				<div
					class="animate-fade-in inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-200 px-4 py-2 text-sm font-medium"
				>
					<span class="relative flex h-2 w-2">
						<span
							class="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"
						></span>
						<span class="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
					</span>
					Paling Populer di Indonesia 🇮🇩
				</div>

				<h1 class="font-heading text-5xl leading-tight font-black tracking-tight lg:text-7xl">
					Digitalisasikan <span class="text-primary italic">Geo-Data</span> Desa Anda Sekarang.
				</h1>

				<p class="mx-auto max-w-xl text-lg leading-relaxed text-base-content/60 lg:mx-0">
					Platform SaaS SIG Enterprise untuk pengelolaan data spasial desa yang modern, aman, dan
					mudah digunakan. Dari RT/RW hingga skala nasional.
				</p>

				<div class="flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
					<a href="/register" class="group btn px-10 btn-lg btn-primary">
						Mulai Sekarang
						<ArrowRight class="size-5 transition-transform group-hover:translate-x-1" />
					</a>
					<button class="btn gap-2 btn-ghost btn-lg">
						<div class="rounded-full bg-primary/10 p-2 text-primary">
							<Play class="size-4 fill-current" />
						</div>
						Lihat Demo
					</button>
				</div>

				<!-- Stats/Trust -->
				<div
					class="flex flex-wrap justify-center gap-8 border-t border-base-200 pt-8 lg:justify-start"
				>
					<div class="flex items-center gap-3">
						<div class="text-primary"><Globe2 class="size-5" /></div>
						<div class="text-sm">
							<span class="block font-bold">100+ Desa</span>
							<span class="text-xs tracking-tighter uppercase opacity-50">Terdaftar</span>
						</div>
					</div>
					<div class="flex items-center gap-3">
						<div class="text-success"><Shield class="size-5" /></div>
						<div class="text-sm">
							<span class="block font-bold">Aman & Terenkripsi</span>
							<span class="text-xs tracking-tighter uppercase opacity-50">Data Privacy</span>
						</div>
					</div>
					<div class="flex items-center gap-3">
						<div class="text-warning"><Zap class="size-5" /></div>
						<div class="text-sm">
							<span class="block font-bold">GeoServer V2</span>
							<span class="text-xs tracking-tighter uppercase opacity-50">Fast Render</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Visual/Mockup -->
			<div class="relative mx-auto w-full max-w-2xl flex-1 lg:max-w-none">
				<div
					class="relative overflow-hidden rounded-2xl border-8 border-neutral bg-neutral shadow-2xl"
				>
					<div class="absolute top-0 left-0 h-1 w-full bg-primary/50"></div>
					<!-- Placeholder for a beautiful map visualization image -->
					<div class="relative aspect-video overflow-hidden bg-base-300">
						<div class="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5"></div>
						<!-- Map UI elements overlay -->
						<div
							class="absolute top-4 left-4 space-y-2 rounded-lg border border-base-200 bg-base-100/90 p-3 shadow-lg backdrop-blur"
						>
							<div class="h-2 w-20 rounded bg-base-300"></div>
							<div class="h-2 w-16 rounded bg-base-300"></div>
						</div>
						<div class="absolute right-4 bottom-4 flex gap-2">
							<div
								class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-lg"
							>
								<ArrowRight class="size-4" />
							</div>
							<div class="h-8 w-8 rounded-full border border-base-200 bg-base-100 shadow-lg"></div>
						</div>
						<!-- Center Pulse -->
						<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
							<span class="relative flex h-12 w-12">
								<span
									class="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-40"
								></span>
								<span
									class="relative flex inline-flex h-12 w-12 items-center justify-center rounded-full border border-primary bg-primary/40"
								>
									<Globe2 class="size-6 text-primary" />
								</span>
							</span>
						</div>
					</div>
				</div>

				<!-- Drifting Cards -->
				<div
					class="animate-bounce-slow absolute -top-10 -right-10 hidden rounded-xl border border-base-200 bg-base-100 p-4 shadow-xl xl:block"
				>
					<div class="flex items-center gap-3">
						<div
							class="flex h-10 w-10 items-center justify-center rounded-full bg-success/20 font-bold text-success"
						>
							✓
						</div>
						<div>
							<p class="text-xs font-bold">GeoJSON Imported</p>
							<p class="text-[10px] opacity-50">542 features processed</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	@keyframes fade-in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.animate-fade-in {
		animation: fade-in 0.6s ease-out forwards;
	}
	@keyframes bounce-slow {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-10px);
		}
	}
	.animate-bounce-slow {
		animation: bounce-slow 4s ease-in-out infinite;
	}
</style>
