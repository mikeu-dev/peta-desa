<script lang="ts">
	import { enhance } from '$app/forms';

	let { form }: { form: any } = $props();

	function generateSlug(name: string): string {
		return name
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim();
	}

	let tenantName = $state('');
	let tenantSlug = $state('');
	let autoSlug = $state(true);

	function handleNameInput(e: Event) {
		const target = e.target as HTMLInputElement;
		tenantName = target.value;
		if (autoSlug) {
			tenantSlug = generateSlug(tenantName);
		}
	}

	function handleSlugInput(e: Event) {
		const target = e.target as HTMLInputElement;
		tenantSlug = target.value;
		autoSlug = false;
	}
</script>

<svelte:head>
	<title>Daftar - Peta Desa</title>
</svelte:head>

<div
	class="flex min-h-screen items-center justify-center bg-gradient-to-br from-base-300 to-base-200 p-4"
>
	<div class="card w-full max-w-lg bg-base-100 shadow-xl">
		<div class="card-body">
			<div class="mb-6 text-center">
				<div class="mb-4 flex justify-center">
					<div class="rounded-full bg-primary/10 p-4">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-12 w-12 text-primary"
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
					</div>
				</div>
				<h2 class="text-2xl font-bold">Daftar Peta Desa</h2>
				<p class="text-base-content/60">Buat akun tenant baru</p>
			</div>

			{#if form?.message}
				<div class="mb-4 alert alert-error">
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
					<span>{form.message}</span>
				</div>
			{/if}

			<form method="post" use:enhance class="space-y-4">
				<!-- Tenant Info -->
				<div class="divider text-xs text-base-content/60">Informasi Organisasi</div>

				<div class="form-control">
					<label class="label" for="tenantName">
						<span class="label-text">Nama Organisasi *</span>
					</label>
					<input
						type="text"
						id="tenantName"
						name="tenantName"
						placeholder="Kabupaten Contoh"
						class="input-bordered input"
						class:input-error={form?.errors?.tenantName}
						required
						value={form?.data?.tenantName ?? tenantName}
						oninput={handleNameInput}
					/>
					{#if form?.errors?.tenantName}
						<label class="label">
							<span class="label-text-alt text-error">{form.errors.tenantName[0]}</span>
						</label>
					{/if}
				</div>

				<div class="form-control">
					<label class="label" for="tenantSlug">
						<span class="label-text">Slug URL *</span>
					</label>
					<div class="join w-full">
						<span class="join-item flex items-center bg-base-200 px-3 text-sm text-base-content/60">
							petadesa.id/
						</span>
						<input
							type="text"
							id="tenantSlug"
							name="tenantSlug"
							placeholder="kabupaten-contoh"
							class="input-bordered input join-item flex-1"
							class:input-error={form?.errors?.tenantSlug}
							required
							pattern="[a-z0-9-]+"
							value={form?.data?.tenantSlug ?? tenantSlug}
							oninput={handleSlugInput}
						/>
					</div>
					{#if form?.errors?.tenantSlug}
						<label class="label">
							<span class="label-text-alt text-error">{form.errors.tenantSlug[0]}</span>
						</label>
					{/if}
				</div>

				<!-- Admin Info -->
				<div class="divider text-xs text-base-content/60">Informasi Admin</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="adminName">
							<span class="label-text">Nama Lengkap *</span>
						</label>
						<input
							type="text"
							id="adminName"
							name="adminName"
							placeholder="John Doe"
							class="input-bordered input"
							class:input-error={form?.errors?.adminName}
							required
							value={form?.data?.adminName ?? ''}
						/>
						{#if form?.errors?.adminName}
							<label class="label">
								<span class="label-text-alt text-error">{form.errors.adminName[0]}</span>
							</label>
						{/if}
					</div>

					<div class="form-control">
						<label class="label" for="adminEmail">
							<span class="label-text">Email *</span>
						</label>
						<input
							type="email"
							id="adminEmail"
							name="adminEmail"
							placeholder="admin@example.com"
							class="input-bordered input"
							class:input-error={form?.errors?.adminEmail}
							required
							value={form?.data?.adminEmail ?? ''}
						/>
						{#if form?.errors?.adminEmail}
							<label class="label">
								<span class="label-text-alt text-error">{form.errors.adminEmail[0]}</span>
							</label>
						{/if}
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div class="form-control">
						<label class="label" for="password">
							<span class="label-text">Password *</span>
						</label>
						<input
							type="password"
							id="password"
							name="password"
							placeholder="••••••••"
							class="input-bordered input"
							class:input-error={form?.errors?.password}
							required
							minlength="6"
						/>
						{#if form?.errors?.password}
							<label class="label">
								<span class="label-text-alt text-error">{form.errors.password[0]}</span>
							</label>
						{/if}
					</div>

					<div class="form-control">
						<label class="label" for="confirmPassword">
							<span class="label-text">Konfirmasi Password *</span>
						</label>
						<input
							type="password"
							id="confirmPassword"
							name="confirmPassword"
							placeholder="••••••••"
							class="input-bordered input"
							class:input-error={form?.errors?.confirmPassword}
							required
						/>
						{#if form?.errors?.confirmPassword}
							<label class="label">
								<span class="label-text-alt text-error">{form.errors.confirmPassword[0]}</span>
							</label>
						{/if}
					</div>
				</div>

				<div class="mt-4 alert text-sm alert-info">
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
							d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
					<span>Trial gratis 30 hari. Tidak perlu kartu kredit.</span>
				</div>

				<button type="submit" class="btn mt-6 w-full gap-2 btn-primary">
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
							d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
						/>
					</svg>
					Daftar Sekarang
				</button>
			</form>

			<div class="divider">atau</div>

			<div class="text-center">
				<span class="text-sm text-base-content/60">Sudah punya akun?</span>
				<a href="/admin/login" class="btn btn-ghost btn-sm">Login</a>
			</div>
		</div>
	</div>
</div>
