<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let isLoading = $state(false);

	let appName = $state(untrack(() => data.settings?.app_name) || 'Peta Desa');
	let supportEmail = $state(untrack(() => data.settings?.support_email) || '');
	let maintenanceMode = $state(untrack(() => data.settings?.maintenance_mode) === 'true');

	// Sync state if data updates (e.g. after action)
	$effect(() => {
		if (data.settings) {
			appName = data.settings.app_name || 'Peta Desa';
			supportEmail = data.settings.support_email || '';
			maintenanceMode = data.settings.maintenance_mode === 'true';
		}
	});
</script>

```
<svelte:head>
	<title>General Settings - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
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
			<h1 class="text-2xl font-bold">General Settings</h1>
			<p class="text-sm text-base-content/60">System configurations and preferences</p>
		</div>
	</div>

	<div class="card border border-base-200 bg-base-100 shadow-sm lg:w-2/3">
		<div class="card-body">
			<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">Application Profile</h2>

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
						<label class="label" for="app_name">
							<span class="label-text font-bold">Application Name</span>
						</label>
						<input
							type="text"
							id="app_name"
							name="app_name"
							bind:value={appName}
							placeholder="e.g. Peta Desa Enterprise"
							class="input-bordered input"
						/>
					</div>

					<div class="form-control">
						<label class="label" for="support_email">
							<span class="label-text font-bold">Support Email</span>
						</label>
						<input
							type="email"
							id="support_email"
							name="support_email"
							bind:value={supportEmail}
							placeholder="support@domain.com"
							class="input-bordered input"
						/>
					</div>

					<div class="divider"></div>

					<div class="form-control">
						<label class="label cursor-pointer justify-start gap-4">
							<span class="label-text font-bold text-error">Maintenance Mode</span>
							<input
								type="checkbox"
								name="maintenance_mode"
								class="toggle toggle-error"
								bind:checked={maintenanceMode}
							/>
						</label>
						<div class="text-xs text-base-content/60">
							If enabled, only Super Admin can access the system. Users will see a maintenance page.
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
