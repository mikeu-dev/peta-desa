<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Settings - {data.tenant.name}</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Settings</h1>
		<p class="text-base-content/60">Manage your organization settings</p>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
		<!-- General -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
						/>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
						/>
					</svg>
					General
				</h2>
				<p class="text-base-content/60">Organization name, logo, and basic info</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/{data.tenant.slug}/settings/general" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>

		<!-- Billing -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
						/>
					</svg>
					Billing
				</h2>
				<p class="text-base-content/60">Manage subscription and payment methods</p>
				{#if data.subscription}
					<div class="mt-2 flex items-center gap-2">
						<span class="badge">{data.subscription.planName}</span>
						<span class="badge badge-success">{data.subscription.status}</span>
					</div>
				{/if}
				<div class="mt-4 card-actions justify-end">
					<a href="/{data.tenant.slug}/settings/billing" class="btn justify-start btn-ghost">
						<span class="w-8">💳</span> Billing & Subscription
					</a>
					<a href="/{data.tenant.slug}/settings/roles" class="btn justify-start btn-ghost">
						<span class="w-8">🛡️</span> Roles & Permissions
					</a>
					<button class="btn justify-start btn-ghost">
						<span class="w-8">👥</span> Team Management
					</button>
				</div>
			</div>
		</div>

		<!-- Team -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
						/>
					</svg>
					Team
				</h2>
				<p class="text-base-content/60">Manage team members and roles</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/{data.tenant.slug}/users" class="btn btn-ghost btn-sm">Manage</a>
				</div>
			</div>
		</div>

		<!-- Map Settings -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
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
					Map Settings
				</h2>
				<p class="text-base-content/60">Default map view, base layers, and branding</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/{data.tenant.slug}/settings/map" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>

		<!-- API Keys -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
						/>
					</svg>
					API Keys
				</h2>
				<p class="text-base-content/60">Manage API keys for external integrations</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/{data.tenant.slug}/settings/api" class="btn btn-ghost btn-sm">Manage</a>
				</div>
			</div>
		</div>

		<!-- Webhooks -->
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title gap-2">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
						/>
					</svg>
					Webhooks
				</h2>
				<p class="text-base-content/60">Configure event notifications</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/{data.tenant.slug}/settings/webhooks" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>
	</div>
</div>
