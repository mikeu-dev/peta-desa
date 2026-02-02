<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import {
		Webhook,
		Plus,
		Trash2,
		CheckCircle2,
		XCircle,
		Clock,
		Activity,
		Globe,
		Eye,
		AlertCircle,
		Shield
	} from 'lucide-svelte';

	let { data } = $props<{ data: PageData }>();

	let isCreateModalOpen = $state(false);
	let selectedTab = $state<'list' | 'logs'>('list');

	const webhooks = $derived(data.webhooks || []);
	const logs = $derived(data.recentLogs || []);
</script>

<svelte:head>
	<title>Webhooks - {data.tenant.name}</title>
</svelte:head>

<div class="space-y-8">
	<div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
		<div>
			<h1 class="flex items-center gap-3 text-3xl font-bold">
				<Webhook class="h-8 w-8 text-primary" />
				Webhooks
			</h1>
			<p class="mt-2 text-base-content/60">
				Get real-time notifications when data changes in your system.
			</p>
		</div>
		<button class="btn btn-primary" onclick={() => (isCreateModalOpen = true)}>
			<Plus class="mr-2 h-4 w-4" />
			Add Webhook
		</button>
	</div>

	<!-- Tabs -->
	<div class="tabs-boxed tabs inline-flex self-start bg-base-100 p-1">
		<button
			class="tab {selectedTab === 'list' ? 'tab-active' : ''}"
			onclick={() => (selectedTab = 'list')}
		>
			Configured Webhooks
		</button>
		<button
			class="tab {selectedTab === 'logs' ? 'tab-active' : ''}"
			onclick={() => (selectedTab = 'logs')}
		>
			Recent Activity
		</button>
	</div>

	{#if selectedTab === 'list'}
		<div class="grid grid-cols-1 gap-6">
			{#each webhooks as wh}
				<div
					class="card border border-base-200 bg-base-100 shadow-sm transition-shadow hover:shadow-md"
				>
					<div class="card-body p-6">
						<div class="flex items-start justify-between">
							<div class="min-w-0 flex-1">
								<div class="flex items-center gap-3">
									<h3 class="mb-1 truncate text-lg font-bold">{wh.url}</h3>
									{#if wh.isActive}
										<div class="badge gap-1 badge-sm badge-success">
											<div class="h-1.5 w-1.5 animate-pulse rounded-full bg-white"></div>
											Active
										</div>
									{/if}
								</div>

								<div class="mt-2 flex flex-wrap gap-2">
									{#each wh.events as event}
										<div class="badge badge-outline text-xs opacity-70">
											{event}
										</div>
									{/each}
								</div>

								<div class="mt-4 flex items-center gap-6 text-sm opacity-60">
									<div class="flex items-center gap-1.5">
										<Shield class="h-4 w-4" />
										<span class="font-mono">whsec_••••••••</span>
									</div>
									<div class="flex items-center gap-1.5">
										<Clock class="h-4 w-4" />
										Created {new Date(wh.createdAt).toLocaleDateString()}
									</div>
								</div>
							</div>

							<div class="flex items-center gap-2">
								<form action="?/delete" method="POST" use:enhance>
									<input type="hidden" name="id" value={wh.id} />
									<button class="btn text-error btn-ghost btn-sm hover:bg-error/10">
										<Trash2 class="h-4 w-4" />
									</button>
								</form>
							</div>
						</div>
					</div>
				</div>
			{:else}
				<div class="card bg-base-100 border border-dashed border-base-300 py-16">
					<div class="flex flex-col items-center opacity-30 text-center px-6">
						<Globe class="h-16 w-16 mb-4" />
						<h3 class="text-2xl font-bold">No Webhooks Active</h3>
						<p class="max-w-md mt-2">
							Connect your external applications or services to receive real-time updates from
							PetaDesa.
						</p>
						<button
							class="btn btn-primary btn-outline mt-8"
							onclick={() => (isCreateModalOpen = true)}
						>
							Setup Your First Webhook
						</button>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<!-- Logs Tab -->
		<div class="card overflow-hidden border border-base-200 bg-base-100 shadow-sm">
			<div class="table-container">
				<table class="table w-full">
					<thead>
						<tr class="bg-base-200/50">
							<th>Event</th>
							<th>Target URL</th>
							<th>Status</th>
							<th>Response</th>
							<th class="text-right">Time</th>
						</tr>
					</thead>
					<tbody>
						{#each logs as item}
							<tr class="hover:bg-base-200/30">
								<td>
									<div class="flex items-center gap-2">
										<Activity class="h-4 w-4 opacity-50" />
										<span class="text-sm font-bold tracking-tight">{item.log.event}</span>
									</div>
								</td>
								<td class="max-w-xs truncate font-mono text-xs opacity-70">
									{item.webhookUrl}
								</td>
								<td>
									{#if item.log.responseStatus && item.log.responseStatus >= 200 && item.log.responseStatus < 300}
										<div class="badge gap-1.5 py-3 text-xs font-medium badge-success">
											<CheckCircle2 class="h-3 w-3" />
											{item.log.responseStatus} OK
										</div>
									{:else if item.log.error}
										<div class="badge gap-1.5 py-3 text-xs font-medium badge-error">
											<XCircle class="h-3 w-3" />
											Failed
										</div>
									{:else}
										<div class="badge gap-1.5 py-3 text-xs font-medium badge-warning">
											<AlertCircle class="h-3 w-3" />
											{item.log.responseStatus || '---'}
										</div>
									{/if}
								</td>
								<td>
									<div class="max-w-[200px] truncate font-mono text-[10px] opacity-60">
										{item.log.error || item.log.responseBody || 'No data'}
									</div>
								</td>
								<td class="text-right text-xs whitespace-nowrap opacity-50">
									{new Date(item.log.createdAt).toLocaleString()}
								</td>
							</tr>
						{:else}
							<tr>
								<td colspan="5" class="py-12 text-center opacity-30 italic">
									No activity logs found. Try triggering an event after setting up a webhook.
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}

	<!-- Create Modal -->
	<dialog class="modal" class:modal-open={isCreateModalOpen}>
		<div class="modal-box max-w-2xl">
			<h3 class="flex items-center gap-2 text-lg font-bold">
				<Plus class="h-5 w-5" />
				Add New Webhook
			</h3>

			<form
				action="?/create"
				method="POST"
				use:enhance={() => {
					isCreateModalOpen = false;
					return async ({ update }) => {
						await update();
					};
				}}
			>
				<div class="mt-6 space-y-6">
					<div class="form-control">
						<label class="label" for="url">
							<span class="label-text font-bold">Endpoint URL</span>
							<span class="label-text-alt italic opacity-50">Must be HTTPS for production</span>
						</label>
						<input
							type="url"
							id="url"
							name="url"
							placeholder="https://your-api.com/webhooks/petadesa"
							class="input-bordered input w-full"
							required
						/>
					</div>

					<div class="form-control">
						<label class="label" for="events">
							<span class="label-text font-bold">Events to deliver</span>
						</label>
						<div class="mt-1 grid grid-cols-1 gap-3 rounded-xl bg-base-200/50 p-4 md:grid-cols-2">
							{#each data.availableEvents as event}
								<label
									class="label cursor-pointer justify-start gap-3 rounded-lg p-2 transition-colors hover:bg-base-200"
								>
									<input
										type="checkbox"
										name="events"
										value={event}
										class="checkbox checkbox-sm checkbox-primary"
									/>
									<span class="label-text">{event}</span>
								</label>
							{/each}
						</div>
					</div>

					<div class="alert rounded-xl border-info/20 px-4 py-3 alert-info shadow-none">
						<Eye class="h-4 w-4" />
						<div class="text-xs">
							Kami akan menyertakan header <code>X-PetaDesa-Signature</code> yang dapat Anda gunakan untuk
							memvalidasi payload.
						</div>
					</div>
				</div>

				<div class="modal-action">
					<button type="button" class="btn btn-ghost" onclick={() => (isCreateModalOpen = false)}
						>Cancel</button
					>
					<button type="submit" class="btn px-8 btn-primary">Save Webhook</button>
				</div>
			</form>
		</div>
	</dialog>
</div>
