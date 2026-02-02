<script lang="ts">
	import { page } from '$app/stores';
	import { Home, Map, PlusCircle, Settings, FileText } from 'lucide-svelte';

	let { tenantSlug } = $props<{ tenantSlug: string }>();

	// Determine active tab based on URL
	let activePath = $derived($page.url.pathname);
</script>

<div class="btm-nav btm-nav-sm pb-safe z-50 border-t border-base-200 bg-base-100 lg:hidden">
	<a
		href="/{tenantSlug}/dashboard"
		class:active={activePath === `/${tenantSlug}/dashboard`}
		class="text-xs"
	>
		<Home class="size-5" />
		<span class="btm-nav-label">Home</span>
	</a>

	<a href="/{tenantSlug}/map" class:active={activePath === `/${tenantSlug}/map`} class="text-xs">
		<Map class="size-5" />
		<span class="btm-nav-label">Peta</span>
	</a>

	<!-- Center Action Button (Survey/Report) -->
	<a href="/{tenantSlug}/map?mode=survey" class="border-none bg-primary text-primary-content">
		<PlusCircle class="size-6" />
	</a>

	<a href="/{tenantSlug}/reports" class:active={activePath.includes('/reports')} class="text-xs">
		<FileText class="size-5" />
		<span class="btm-nav-label">Laporan</span>
	</a>

	<a href="/{tenantSlug}/settings" class:active={activePath.includes('/settings')} class="text-xs">
		<Settings class="size-5" />
		<span class="btm-nav-label">Akun</span>
	</a>
</div>

<style>
	/* Safe area padding for iPhone X+ */
	.pb-safe {
		padding-bottom: env(safe-area-inset-bottom);
	}
</style>
