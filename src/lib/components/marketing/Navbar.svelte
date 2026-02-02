<script lang="ts">
	import { Layers } from 'lucide-svelte';
	let { tenantSlug = '' } = $props<{ tenantSlug?: string }>();
</script>

<div
	class="navbar sticky top-0 z-50 border-b border-base-200 bg-base-100/80 px-4 backdrop-blur-md lg:px-8"
>
	<div class="navbar-start">
		<a href="/" class="flex items-center gap-2 text-xl font-bold tracking-tight">
			<div class="rounded-lg bg-primary p-1.5 text-primary-content">
				<Layers class="size-6" />
			</div>
			<span>Peta<span class="text-primary">Desa</span></span>
		</a>
	</div>

	<div class="navbar-center hidden lg:flex">
		<ul class="menu menu-horizontal gap-2 px-1 font-medium">
			<li><a href="#features">Fitur</a></li>
			<li><a href="#how-it-works">Cara Kerja</a></li>
			<li><a href="#pricing">Harga</a></li>
			<li><a href="/map">Eksplor Peta</a></li>
		</ul>
	</div>

	<div class="navbar-end gap-2">
		<a href="/login" class="btn hidden btn-ghost btn-sm sm:flex">Masuk</a>
		<a href="/register" class="btn btn-sm btn-primary md:btn-md">Mulai Gratis</a>
	</div>
</div>
