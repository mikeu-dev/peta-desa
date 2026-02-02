<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let isLoading = $state(false);

	// Initial values
	let serverKey = $state(untrack(() => data.settings?.midtrans_server_key) || '');
	let clientKey = $state(untrack(() => data.settings?.midtrans_client_key) || '');
	let isProduction = $state(untrack(() => data.settings?.midtrans_is_production) === 'true');

	$effect(() => {
		if (data.settings) {
			serverKey = data.settings.midtrans_server_key || '';
			clientKey = data.settings.midtrans_client_key || '';
			isProduction = data.settings.midtrans_is_production === 'true';
		}
	});
</script>

<svelte:head>
	<title>Payment Settings - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex items-center gap-4">
		<a href="/admin/settings" class="btn btn-circle btn-ghost btn-sm" aria-label="Back to Settings">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		<div>
			<h1 class="text-2xl font-bold">Payment Gateways</h1>
			<p class="text-sm text-base-content/60">Configure Midtrans integration</p>
		</div>
	</div>

	<div class="card border border-base-200 bg-base-100 shadow-sm lg:w-2/3">
		<div class="card-body">
			<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5 text-primary"
					viewBox="0 0 24 24"
					fill="currentColor"
				>
					<path
						d="M4.5 3.75a3 3 0 00-3 3v10.5a3 3 0 003 3h15a3 3 0 003-3V6.75a3 3 0 00-3-3h-15zM4.5 7.5a.75.75 0 01.75-.75h13.5a.75.75 0 010 1.5H5.25a.75.75 0 01-.75-.75zm1.5 6a.75.75 0 000 1.5h6a.75.75 0 000-1.5H6z"
					/>
				</svg>
				Midtrans Configuration
			</h2>

			<form
				method="POST"
				action="?/save"
				use:enhance={() => {
					isLoading = true;
					return async ({ update }) => {
						await update();
						isLoading = false;
					};
				}}
			>
				<div class="space-y-4">
					<div class="form-control">
						<label class="label" for="midtrans_server_key">
							<span class="label-text font-bold">Server Key</span>
							<div class="tooltip tooltip-left" data-tip="Secret key from Midtrans Dashboard">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 24 24"
									stroke-width="1.5"
									stroke="currentColor"
									class="h-4 w-4 text-base-content/50"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
									/>
								</svg>
							</div>
						</label>
						<input
							type="text"
							id="midtrans_server_key"
							name="midtrans_server_key"
							bind:value={serverKey}
							placeholder="SB-Mid-server-..."
							class="input-bordered input font-mono text-sm"
						/>
						<label class="label" for="midtrans_server_key">
							<span class="label-text-alt text-base-content/60"
								>Keep masked value to retain existing key.</span
							>
						</label>
					</div>

					<div class="form-control">
						<label class="label" for="midtrans_client_key">
							<span class="label-text font-bold">Client Key</span>
						</label>
						<input
							type="text"
							id="midtrans_client_key"
							name="midtrans_client_key"
							bind:value={clientKey}
							placeholder="SB-Mid-client-..."
							class="input-bordered input font-mono text-sm"
						/>
					</div>

					<div class="form-control">
						<label class="label cursor-pointer justify-start gap-3">
							<span class="label-text font-bold">Production Mode</span>
							<input
								type="checkbox"
								name="midtrans_is_production"
								class="toggle toggle-primary"
								bind:checked={isProduction}
							/>
						</label>
						<div class="ml-1 text-xs text-base-content/60">
							{isProduction
								? 'Using Production Environment (Real Money)'
								: 'Using Sandbox Environment (Testing)'}
						</div>
					</div>
				</div>

				<div class="mt-8 card-actions justify-end">
					<button type="submit" class="btn min-w-[120px] btn-primary" disabled={isLoading}>
						{#if isLoading}
							<span class="loading loading-xs loading-spinner"></span>
							Saving...
						{:else}
							Save Changes
						{/if}
					</button>
				</div>
			</form>
		</div>
	</div>
</div>
