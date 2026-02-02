<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import {
		Key,
		Plus,
		Trash2,
		Copy,
		Check,
		AlertTriangle,
		Clock,
		ShieldCheck,
		Info,
		Eye,
		EyeOff
	} from 'lucide-svelte';

	let { data, form } = $props<{ data: PageData; form: any }>();

	let isCreateModalOpen = $state(false);
	let copiedKeyId = $state<string | null>(null);
	let showNewKey = $state(true);

	const apiKeys = $derived(data.apiKeys || []);

	async function copyToClipboard(text: string, id: string) {
		await navigator.clipboard.writeText(text);
		copiedKeyId = id;
		setTimeout(() => {
			if (copiedKeyId === id) copiedKeyId = null;
		}, 2000);
	}
</script>

<svelte:head>
	<title>API Management - {data.tenant.name}</title>
</svelte:head>

<div class="space-y-8">
	<div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
		<div>
			<h1 class="flex items-center gap-3 text-3xl font-bold">
				<Key class="h-8 w-8 text-primary" />
				API Management
			</h1>
			<p class="mt-2 text-base-content/60">
				Manage your API keys for third-party integrations and custom apps.
			</p>
		</div>
		<button class="btn btn-primary" onclick={() => (isCreateModalOpen = true)}>
			<Plus class="mr-2 h-4 w-4" />
			Generate New Key
		</button>
	</div>

	{#if form?.success && form?.newKey}
		<div class="alert border-2 border-success/20 alert-success shadow-lg">
			<ShieldCheck class="h-6 w-6" />
			<div class="flex-1">
				<h3 class="font-bold">API Key Berhasil Dibuat!</h3>
				<p class="text-sm">
					Silakan simpan key ini sekarang. Demi keamanan, Anda tidak akan bisa melihatnya lagi
					setelah menutup halaman ini.
				</p>

				<div class="group mt-4 flex items-center gap-2">
					<div class="join w-full">
						<input
							type={showNewKey ? 'text' : 'password'}
							readonly
							value={form.newKey.rawKey}
							class="input-bordered input join-item w-full bg-base-200 font-mono text-sm"
						/>
						<button
							class="btn join-item btn-square"
							onclick={() => (showNewKey = !showNewKey)}
							title={showNewKey ? 'Sembunyikan' : 'Tampilkan'}
						>
							{#if showNewKey}
								<EyeOff class="h-4 w-4" />
							{:else}
								<Eye class="h-4 w-4" />
							{/if}
						</button>
						<button
							class="btn join-item px-6 btn-primary"
							onclick={() => copyToClipboard(form.newKey.rawKey, 'new')}
						>
							{#if copiedKeyId === 'new'}
								<Check class="mr-2 h-4 w-4" />
								Copied
							{:else}
								<Copy class="mr-2 h-4 w-4" />
								Copy
							{/if}
						</button>
					</div>
				</div>
			</div>
		</div>
	{/if}

	<div class="card overflow-hidden border border-base-200 bg-base-100 shadow-sm">
		<div class="table-container">
			<table class="table w-full">
				<thead>
					<tr class="bg-base-200/50">
						<th>Name</th>
						<th>Secret Key (Prefix)</th>
						<th>Created At</th>
						<th>Last Used</th>
						<th class="text-right">Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each apiKeys as key}
						<tr class="transition-colors hover:bg-base-200/30">
							<td>
								<div class="font-bold">{key.name}</div>
								<div class="font-mono text-[10px] tracking-widest uppercase opacity-50">
									Live Key
								</div>
							</td>
							<td>
								<code class="rounded bg-base-200 px-2 py-1 font-mono text-xs">
									{key.prefix}••••••••••••••••
								</code>
							</td>
							<td>
								<div class="flex items-center gap-2 text-sm">
									<Clock class="h-3 w-3 opacity-50" />
									{new Date(key.createdAt).toLocaleDateString()}
								</div>
							</td>
							<td>
								{#if key.lastUsedAt}
									<div class="flex items-center gap-2 text-sm font-medium text-success">
										<Check class="h-3 w-3" />
										{new Date(key.lastUsedAt).toLocaleString()}
									</div>
								{:else}
									<span class="text-xs italic opacity-50">Never used</span>
								{/if}
							</td>
							<td class="text-right">
								<form action="?/delete" method="POST" use:enhance>
									<input type="hidden" name="id" value={key.id} />
									<button class="btn text-error btn-ghost btn-sm hover:bg-error/10">
										<Trash2 class="h-4 w-4" />
									</button>
								</form>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="5" class="py-12 text-center">
								<div class="flex flex-col items-center opacity-30">
									<Key class="h-12 w-12 mb-2" />
									<p class="text-lg font-medium">No API Keys found</p>
									<p class="text-sm">Create your first key to start using the REST API.</p>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<!-- Information Section -->
	<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
		<div class="card border border-info/20 bg-info/5 shadow-none">
			<div class="card-body p-6">
				<h3 class="flex items-center gap-2 font-bold text-info">
					<Info class="h-5 w-5" />
					How to use API?
				</h3>
				<p class="mt-2 text-sm opacity-80">
					Gunakan API Key sebagai header autentikasi pada setiap request:
				</p>
				<div class="mt-3 rounded-lg bg-base-300 p-4 font-mono text-xs">
					Authorization: Bearer pd_live_...
				</div>
			</div>
		</div>

		<div class="card border border-warning/20 bg-warning/5 shadow-none">
			<div class="card-body p-6">
				<h3 class="flex items-center gap-2 font-bold text-warning">
					<AlertTriangle class="h-5 w-5" />
					Security Best Practices
				</h3>
				<ul class="mt-2 list-inside list-disc space-y-2 text-sm opacity-80">
					<li>Jangan pernah membagikan API Key Anda di client-side code (JS).</li>
					<li>Gunakan environment variables di server-side untuk menyimpan key.</li>
					<li>Segera hapus key jika terdeteksi kebocoran atau tidak digunakan lagi.</li>
				</ul>
			</div>
		</div>
	</div>

	<!-- Create Modal -->
	<dialog class="modal" class:modal-open={isCreateModalOpen}>
		<div class="modal-box">
			<h3 class="flex items-center gap-2 text-lg font-bold">
				<Plus class="h-5 w-5" />
				Generate New API Key
			</h3>
			<p class="py-4 text-sm opacity-70">
				Beri nama untuk kunci API baru ini (misal: "Mobile App" atau "Integration Site").
			</p>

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
				<div class="form-control">
					<label class="label" for="name">
						<span class="label-text">Key Name</span>
					</label>
					<input
						type="text"
						id="name"
						name="name"
						placeholder="e.g. Production Web Client"
						class="input-bordered input w-full"
						required
					/>
				</div>
				<div class="modal-action">
					<button type="button" class="btn btn-ghost" onclick={() => (isCreateModalOpen = false)}
						>Cancel</button
					>
					<button type="submit" class="btn px-8 btn-primary">Generate Key</button>
				</div>
			</form>
		</div>
	</dialog>
</div>
