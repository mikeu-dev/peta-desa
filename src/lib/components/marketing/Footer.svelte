<script lang="ts">
	import { Layers, Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-svelte';
</script>

<footer
	class="bg-base-900 border-base-800 border-t bg-neutral px-4 pt-16 pb-8 text-neutral-content lg:px-8"
>
	<div class="mb-12 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
		<!-- Brand Section -->
		<div class="space-y-4">
			<div
				class="font-heading flex items-center gap-2 text-2xl font-bold tracking-tight text-white"
			>
				<div class="rounded-lg bg-primary p-1.5 text-primary-content">
					<Layers class="size-6" />
				</div>
				<span>Peta<span class="text-primary">Desa</span></span>
			</div>
			<p class="max-w-xs text-sm leading-relaxed text-neutral-content/60">
				Platform SaaS Sistem Informasi Geografis (SIG) terpadu untuk percepatan digitalisasi data
				desa di seluruh Indonesia.
			</p>
			<div class="flex gap-4">
				<a href="https://facebook.com" class="btn btn-circle btn-ghost btn-sm hover:text-primary"
					><Facebook class="size-5" /></a
				>
				<a href="https://twitter.com" class="btn btn-circle btn-ghost btn-sm hover:text-primary"
					><Twitter class="size-5" /></a
				>
				<a href="https://instagram.com" class="btn btn-circle btn-ghost btn-sm hover:text-primary"
					><Instagram class="size-5" /></a
				>
			</div>
		</div>

		<!-- Quick Links -->
		<div>
			<h4 class="mb-6 text-xs font-bold tracking-widest text-white uppercase">Produk</h4>
			<ul class="space-y-3 text-sm text-neutral-content/70">
				<li><a href="#features" class="transition-colors hover:text-primary">Fitur Utama</a></li>
				<li>
					<a href="#pricing" class="transition-colors hover:text-primary">Paket Subscription</a>
				</li>
				<li><a href="/map" class="transition-colors hover:text-primary">Eksplorasi Peta</a></li>
				<li><a href="/api-docs" class="transition-colors hover:text-primary">Developer API</a></li>
			</ul>
		</div>

		<!-- Resources -->
		<div>
			<h4 class="mb-6 text-xs font-bold tracking-widest text-white uppercase">Aplikasi</h4>
			<ul class="space-y-3 text-sm text-neutral-content/70">
				<li>
					<a href="/register" class="transition-colors hover:text-primary">Pendaftaran Desa</a>
				</li>
				<li><a href="/login" class="transition-colors hover:text-primary">Portal Admin</a></li>
				<li><a href="/help" class="transition-colors hover:text-primary">Pusat Bantuan</a></li>
				<li>
					<a href="/terms" class="transition-colors hover:text-primary">Syarat & Ketentuan</a>
				</li>
			</ul>
		</div>

		<!-- Contact Info -->
		<div>
			<h4 class="mb-6 text-xs font-bold tracking-widest text-white uppercase">Kontak Kami</h4>
			<ul class="space-y-4 text-sm text-neutral-content/70">
				<li class="flex gap-3">
					<Mail class="size-5 shrink-0 text-primary" />
					<span>kontak@petadesa.id</span>
				</li>
				<li class="flex gap-3">
					<Phone class="size-5 shrink-0 text-primary" />
					<span>+62 (21) 1234-5678</span>
				</li>
				<li class="flex gap-3">
					<MapPin class="size-5 shrink-0 text-primary" />
					<span>Jakarta Selatan, DKI Jakarta, Indonesia</span>
				</li>
			</ul>
		</div>
	</div>

	<div
		class="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-content/40 md:flex-row"
	>
		<p>© 2026 PetaDesa SaaS Enterprise. All rights reserved.</p>
		<p>Built for Digital Indonesia 🇮🇩</p>
	</div>
</footer>
