<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import { onMount } from 'svelte';

	let { data, form }: { data: PageData; form: any } = $props();

	// Midtrans Snap handling
	$effect(() => {
		if (form?.success && form?.snapToken) {
			// @ts-ignore
			window.snap.pay(form.snapToken, {
				onSuccess: function (result: any) {
					console.log('success', result);
					window.location.reload();
				},
				onPending: function (result: any) {
					console.log('pending', result);
					window.location.reload();
				},
				onError: function (result: any) {
					console.log('error', result);
				},
				onClose: function () {
					console.log('customer closed the popup without finishing the payment');
				}
			});
		}
	});

	const getStatusBadgeClass = (status: string) => {
		switch (status.toLowerCase()) {
			case 'paid':
				return 'badge-success';
			case 'pending':
				return 'badge-warning';
			case 'failed':
				return 'badge-error';
			case 'cancelled':
				return 'badge-ghost';
			default:
				return 'badge-neutral';
		}
	};
</script>

<svelte:head>
	<title>Billing - {data.tenant.name}</title>
	<script
		src="https://app.sandbox.midtrans.com/snap/snap.js"
		data-client-key="SB-Mid-client-placeholder"
	></script>
</svelte:head>

<div class="space-y-6">
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href="/{data.tenant.slug}">Dashboard</a></li>
			<li><a href="/{data.tenant.slug}/settings">Settings</a></li>
			<li>Billing</li>
		</ul>
	</div>

	<div>
		<h1 class="text-3xl font-bold">Billing & Subscription</h1>
		<p class="text-base-content/60">Manage your subscription and usage</p>
	</div>

	{#if form?.message}
		<div class="alert" class:alert-success={form.success} class:alert-error={!form.success}>
			{#if form.success}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 shrink-0 stroke-current"
					fill="none"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			{:else}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-6 w-6 shrink-0 stroke-current"
					fill="none"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			{/if}
			<span>{form.message}</span>
		</div>
	{/if}

	<!-- Current Subscription -->
	{#if data.subscription}
		<div class="card bg-gradient-to-r from-primary to-secondary text-primary-content shadow-lg">
			<div class="card-body">
				<div class="flex flex-wrap items-center justify-between gap-4">
					<div>
						<p class="text-sm opacity-80">Current Plan</p>
						<h2 class="text-3xl font-bold">{data.subscription.planName}</h2>
						{#if data.subscription.isTrial}
							<span class="mt-2 badge badge-warning">Trial</span>
						{/if}
					</div>
					<div class="text-right">
						{#if data.subscription.daysRemaining !== null}
							<p class="text-4xl font-bold">{data.subscription.daysRemaining}</p>
							<p class="text-sm opacity-80">days remaining</p>
						{:else}
							<p class="text-sm opacity-80">No expiry</p>
						{/if}
					</div>
				</div>
				{#if data.subscription.isExpired}
					<div class="mt-4 alert alert-warning">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 shrink-0 stroke-current"
							fill="none"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
						<span>Your subscription has expired. Upgrade to continue using premium features.</span>
					</div>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Usage Stats -->
	{#if data.usage}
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
							d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
						/>
					</svg>
					Resource Usage
				</h2>

				<div class="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
					<!-- Storage -->
					<div>
						<div class="mb-2 flex justify-between text-sm">
							<span class="font-medium">Storage</span>
							<span class="text-base-content/60">
								{data.usage.usedStorageMb} / {data.usage.limits.maxStorageMb} MB
							</span>
						</div>
						<progress
							class="progress w-full"
							class:progress-primary={data.usage.percentages.storage < 80}
							class:progress-warning={data.usage.percentages.storage >= 80 &&
								data.usage.percentages.storage < 95}
							class:progress-error={data.usage.percentages.storage >= 95}
							value={data.usage.percentages.storage}
							max="100"
						></progress>
					</div>

					<!-- Layers -->
					<div>
						<div class="mb-2 flex justify-between text-sm">
							<span class="font-medium">Layers</span>
							<span class="text-base-content/60">
								{data.usage.totalLayers} / {data.usage.limits.maxLayers}
							</span>
						</div>
						<progress
							class="progress w-full"
							class:progress-primary={data.usage.percentages.layers < 80}
							class:progress-warning={data.usage.percentages.layers >= 80 &&
								data.usage.percentages.layers < 95}
							class:progress-error={data.usage.percentages.layers >= 95}
							value={data.usage.percentages.layers}
							max="100"
						></progress>
					</div>

					<!-- Features -->
					<div>
						<div class="mb-2 flex justify-between text-sm">
							<span class="font-medium">Features</span>
							<span class="text-base-content/60">
								{data.usage.totalFeatures.toLocaleString()} / {data.usage.limits.maxFeatures.toLocaleString()}
							</span>
						</div>
						<progress
							class="progress w-full"
							class:progress-primary={data.usage.percentages.features < 80}
							class:progress-warning={data.usage.percentages.features >= 80 &&
								data.usage.percentages.features < 95}
							class:progress-error={data.usage.percentages.features >= 95}
							value={data.usage.percentages.features}
							max="100"
						></progress>
					</div>
				</div>
			</div>
		</div>
	{/if}

	<!-- Available Plans -->
	<div>
		<h2 class="mb-4 text-xl font-bold">Available Plans</h2>
		<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
			{#each data.plans as plan}
				{@const isCurrent = data.subscription?.planId === plan.id}
				<div
					class="card bg-base-100 shadow-sm"
					class:ring-2={isCurrent}
					class:ring-primary={isCurrent}
				>
					<div class="card-body">
						{#if isCurrent}
							<span class="absolute top-4 right-4 badge badge-primary">Current</span>
						{/if}

						<h3 class="card-title">{plan.name}</h3>

						<ul class="mt-4 space-y-2 text-sm">
							<li class="flex items-center gap-2">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4 text-success"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
								{plan.maxUsers} users
							</li>
							<li class="flex items-center gap-2">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4 text-success"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
								{plan.maxLayers} layers
							</li>
							<li class="flex items-center gap-2">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4 text-success"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
								{plan.maxFeatures.toLocaleString()} features
							</li>
							<li class="flex items-center gap-2">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4 text-success"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
								{plan.maxStorageMb} MB storage
							</li>
							<li class="flex items-center gap-2">
								{#if plan.allowPublicMap}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-4 w-4 text-success"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M5 13l4 4L19 7"
										/>
									</svg>
								{:else}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-4 w-4 text-base-content/30"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M6 18L18 6M6 6l12 12"
										/>
									</svg>
								{/if}
								Public map
							</li>
						</ul>

						<div class="mt-6 card-actions justify-end">
							{#if isCurrent}
								<button class="btn btn-disabled btn-sm">Current Plan</button>
							{:else}
								<form method="post" action="?/upgrade" use:enhance>
									<input type="hidden" name="planId" value={plan.id} />
									<button type="submit" class="btn btn-sm btn-primary">
										{plan.name === 'Free' ? 'Downgrade' : 'Upgrade'}
									</button>
								</form>
							{/if}
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Payment History -->
	<div class="card overflow-hidden bg-base-100 shadow-sm">
		<div class="card-body p-0">
			<div class="p-6 pb-2">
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
							d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
						/>
					</svg>
					Payment History
				</h2>
			</div>

			<div class="overflow-x-auto">
				<table class="table w-full table-zebra">
					<thead>
						<tr>
							<th>Invoice ID</th>
							<th>Date</th>
							<th>Description</th>
							<th>Amount</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						{#each data.invoices as invoice}
							<tr>
								<td class="font-mono text-xs">{invoice.id.substring(0, 8)}...</td>
								<td>{new Date(invoice.createdAt).toLocaleDateString()}</td>
								<td>
									{#each invoice.items as any[] as item}
										<div class="text-xs">{item.description}</div>
									{/each}
								</td>
								<td class="font-bold">Rp {Number(invoice.amount).toLocaleString('id-ID')}</td>
								<td>
									<span class="badge badge-sm {getStatusBadgeClass(invoice.status)}">
										{invoice.status}
									</span>
								</td>
							</tr>
						{:else}
							<tr>
								<td colspan="5" class="text-center py-8 text-base-content/40">
									No invoices found.
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>

	<!-- Payment Methods (placeholder) -->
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
				Payment Methods
			</h2>
			<p class="text-base-content/60">No payment methods configured yet.</p>
			<div class="mt-4 card-actions justify-end">
				<button class="btn btn-ghost btn-sm" disabled>Add Payment Method</button>
			</div>
		</div>
	</div>
</div>
