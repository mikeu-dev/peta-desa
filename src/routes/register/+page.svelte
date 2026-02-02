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

<div class="flex min-h-screen items-center justify-center bg-base-200 p-4 font-sans">
	<div class="card w-full max-w-2xl border border-base-300 bg-base-100 shadow-xl">
		<div class="card-body p-8">
			<!-- Header -->
			<div class="mb-8 text-center">
				<div
					class="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm transition-transform hover:scale-105"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-8 w-8"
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
				<h2 class="text-3xl font-black tracking-tight">Buat Akun Desa</h2>
				<p class="mt-2 text-sm font-medium text-base-content/60">
					Mulai digitalisasi peta wilayah Anda hari ini
				</p>
			</div>

			{#if form?.message}
				<div role="alert" class="mb-6 alert alert-error shadow-sm">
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
					<span class="font-medium">{form.message}</span>
				</div>
			{/if}

			<form method="post" use:enhance class="space-y-6">
				<!-- Section: Organization -->
				<div class="space-y-4">
					<h3
						class="flex items-center gap-2 border-b border-base-200 pb-2 text-xs font-bold tracking-widest text-base-content/40 uppercase"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 20 20"
							fill="currentColor"
							class="h-4 w-4"
						>
							<path
								fill-rule="evenodd"
								d="M4 16.5v-13h-.25a.75.75 0 010-1.5h12.5a.75.75 0 010 1.5H16v13h.25a.75.75 0 010 1.5h-12.5a.75.75 0 010-1.5H4zM10 14h4v-1h-4v1zm0-4h4V9h-4v1zm0-4h4V5h-4v1z"
								clip-rule="evenodd"
							/>
						</svg>
						Organisasi
					</h3>

					<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
						<div class="form-control w-full">
							<label class="label pt-0" for="tenantName">
								<span class="label-text font-bold">Nama Desa / Instansi</span>
							</label>
							<input
								type="text"
								id="tenantName"
								name="tenantName"
								placeholder="Contoh: Desa Sukamaju"
								class="input-bordered input w-full transition-all focus:border-primary focus:outline-none"
								class:input-error={form?.errors?.tenantName}
								required
								value={form?.data?.tenantName ?? tenantName}
								oninput={handleNameInput}
							/>
							{#if form?.errors?.tenantName}
								<div class="mt-1 text-xs font-medium text-error">{form.errors.tenantName[0]}</div>
							{/if}
						</div>

						<div class="form-control w-full">
							<label class="label pt-0" for="tenantSlug">
								<span class="label-text font-bold">URL Portal</span>
							</label>
							<div class="join w-full">
								<div
									class="join-item flex items-center border border-r-0 border-base-300 bg-base-200/50 px-3 font-mono text-sm text-base-content/60"
								>
									petadesa.id/
								</div>
								<input
									type="text"
									id="tenantSlug"
									name="tenantSlug"
									placeholder="desa-sukamaju"
									class="input-bordered input join-item flex-1 font-mono text-sm transition-all focus:border-primary focus:outline-none"
									class:input-error={form?.errors?.tenantSlug}
									required
									pattern="[a-z0-9-]+"
									value={form?.data?.tenantSlug ?? tenantSlug}
									oninput={handleSlugInput}
								/>
							</div>
							{#if form?.errors?.tenantSlug}
								<div class="mt-1 text-xs font-medium text-error">{form.errors.tenantSlug[0]}</div>
							{/if}
						</div>
					</div>
				</div>

				<!-- Section: Admin -->
				<div class="space-y-4 pt-4">
					<h3
						class="flex items-center gap-2 border-b border-base-200 pb-2 text-xs font-bold tracking-widest text-base-content/40 uppercase"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 20 20"
							fill="currentColor"
							class="h-4 w-4"
						>
							<path
								fill-rule="evenodd"
								d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
								clip-rule="evenodd"
							/>
						</svg>
						Akun Administrator
					</h3>

					<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
						<div class="form-control">
							<label class="label pt-0" for="adminName">
								<span class="label-text font-bold">Nama Lengkap</span>
							</label>
							<input
								type="text"
								id="adminName"
								name="adminName"
								placeholder="John Doe"
								class="input-bordered input transition-all focus:border-primary focus:outline-none"
								class:input-error={form?.errors?.adminName}
								required
								value={form?.data?.adminName ?? ''}
							/>
							{#if form?.errors?.adminName}
								<div class="mt-1 text-xs font-medium text-error">{form.errors.adminName[0]}</div>
							{/if}
						</div>

						<div class="form-control">
							<label class="label pt-0" for="adminEmail">
								<span class="label-text font-bold">Email Resmi</span>
							</label>
							<input
								type="email"
								id="adminEmail"
								name="adminEmail"
								placeholder="admin@desa.id"
								class="input-bordered input transition-all focus:border-primary focus:outline-none"
								class:input-error={form?.errors?.adminEmail}
								required
								value={form?.data?.adminEmail ?? ''}
							/>
							{#if form?.errors?.adminEmail}
								<div class="mt-1 text-xs font-medium text-error">{form.errors.adminEmail[0]}</div>
							{/if}
						</div>
					</div>

					<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
						<div class="form-control">
							<label class="label pt-0" for="password">
								<span class="label-text font-bold">Password</span>
							</label>
							<input
								type="password"
								id="password"
								name="password"
								placeholder="••••••••"
								class="input-bordered input transition-all focus:border-primary focus:outline-none"
								class:input-error={form?.errors?.password}
								required
								minlength="6"
							/>
							{#if form?.errors?.password}
								<div class="mt-1 text-xs font-medium text-error">{form.errors.password[0]}</div>
							{/if}
						</div>

						<div class="form-control">
							<label class="label pt-0" for="confirmPassword">
								<span class="label-text font-bold">Konfirmasi Password</span>
							</label>
							<input
								type="password"
								id="confirmPassword"
								name="confirmPassword"
								placeholder="••••••••"
								class="input-bordered input transition-all focus:border-primary focus:outline-none"
								class:input-error={form?.errors?.confirmPassword}
								required
							/>
							{#if form?.errors?.confirmPassword}
								<div class="mt-1 text-xs font-medium text-error">
									{form.errors.confirmPassword[0]}
								</div>
							{/if}
						</div>
					</div>
				</div>

				<!-- Promo Box -->
				<div
					class="rounded-xl border border-info/20 bg-info/5 p-4 text-sm text-info-content/80 shadow-inner"
				>
					<div class="flex gap-3">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5 shrink-0 text-info"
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
						<div class="font-medium">
							Sistem Free Trial selama 30 hari. Akses penuh ke seluruh fitur Enterprise tanpa
							komitmen kartu kredit.
						</div>
					</div>
				</div>

				<button
					type="submit"
					class="btn w-full shadow-lg shadow-primary/20 btn-primary hover:shadow-primary/40"
				>
					Daftar Sekarang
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
							d="M17 8l4 4m0 0l-4 4m4-4H3"
						/>
					</svg>
				</button>
			</form>

			<div class="mt-8">
				<div class="relative">
					<div class="absolute inset-0 flex items-center">
						<div class="w-full border-t border-base-300"></div>
					</div>
					<div class="relative flex justify-center text-sm">
						<span class="bg-base-100 px-2 text-base-content/60">Sudah memiliki akun?</span>
					</div>
				</div>

				<div class="mt-6 flex justify-center">
					<a href="/admin/login" class="btn gap-2 btn-ghost btn-sm">
						Login ke Dashboard
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 20 20"
							fill="currentColor"
							class="h-4 w-4"
						>
							<path
								fill-rule="evenodd"
								d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
								clip-rule="evenodd"
							/>
						</svg>
					</a>
				</div>
			</div>
		</div>
	</div>
</div>
