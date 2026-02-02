<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data, form } = $props();

	const invitation = $derived(data.invitation);
	const user = $derived(data.user);
</script>

<svelte:head>
	<title>Join {invitation.tenantName} - PetaDesa</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-base-200 p-4">
	<div class="card w-full max-w-md bg-base-100 shadow-xl">
		<div class="card-body items-center text-center">
			<div
				class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary"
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
						d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
					/>
				</svg>
			</div>

			<h2 class="card-title text-2xl">Undangan Bergabung</h2>
			<p class="text-base-content/60">
				Anda telah diundang untuk bergabung dengan <span class="font-bold text-base-content"
					>{invitation.tenantName}</span
				>
			</p>

			<div class="divider"></div>

			{#if !user}
				<div class="space-y-4">
					<p class="text-sm">
						Silakan masuk atau buat akun baru menggunakan email <strong>{invitation.email}</strong> untuk
						menerima undangan ini.
					</p>
					<div class="flex flex-col gap-2">
						<a href="/login?redirectTo=/invite/{data.token}" class="btn btn-primary">
							Login Sekarang
						</a>
						<a href="/register?email={invitation.email}" class="btn btn-ghost">
							Daftar Akun Baru
						</a>
					</div>
				</div>
			{:else if user.email !== invitation.email}
				<div class="alert alert-warning">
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
					<span
						>Email Anda (<strong>{user.email}</strong>) tidak sesuai dengan email undangan (<strong>
							{invitation.email}</strong
						>).</span
					>
				</div>
				<div class="mt-4">
					<a href="/logout?redirectTo=/invite/{data.token}" class="btn btn-outline btn-sm">
						Ganti Akun
					</a>
				</div>
			{:else}
				<div class="w-full space-y-4">
					<div class="rounded-lg bg-base-200 p-4 text-left">
						<p class="text-xs tracking-wider text-base-content/40 uppercase">Akun Anda</p>
						<p class="font-medium">{user.name}</p>
						<p class="text-sm text-base-content/60">{user.email}</p>
					</div>

					{#if form?.message}
						<div class="alert text-sm alert-error">
							<span>{form.message}</span>
						</div>
					{/if}

					<form method="post" action="?/accept" use:enhance class="w-full">
						<button type="submit" class="btn w-full btn-primary"> Terima Undangan & Gabung </button>
					</form>
				</div>
			{/if}

			<div class="mt-8">
				<a href="/" class="link text-sm text-base-content/40 link-hover"> Kembali ke Beranda </a>
			</div>
		</div>
	</div>
</div>
