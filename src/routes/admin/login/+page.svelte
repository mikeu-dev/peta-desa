<script lang="ts">
	import { enhance } from '$app/forms';

	let { form }: { form: any } = $props();
</script>

<svelte:head>
	<title>Login - Peta Desa Admin</title>
</svelte:head>

<div
	class="flex min-h-screen items-center justify-center bg-gradient-to-br from-base-300 to-base-200 p-4"
>
	<div class="card w-full max-w-md bg-base-100 shadow-xl">
		<div class="card-body">
			<div class="mb-6 text-center">
				<h1 class="mb-2 text-4xl">🗺️</h1>
				<h2 class="text-2xl font-bold">Peta Desa</h2>
				<p class="text-base-content/60">Admin Panel Login</p>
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
				<div class="form-control">
					<label class="label" for="email">
						<span class="label-text">Email</span>
					</label>
					<input
						type="email"
						id="email"
						name="email"
						placeholder="admin@example.com"
						class="input-bordered input w-full"
						required
						value={form?.data?.email ?? ''}
					/>
				</div>

				<div class="form-control">
					<label class="label" for="password">
						<span class="label-text">Password</span>
					</label>
					<input
						type="password"
						id="password"
						name="password"
						placeholder="••••••••"
						class="input-bordered input w-full"
						required
					/>
				</div>

				<button type="submit" class="btn mt-6 w-full btn-primary"> Login </button>
			</form>

			<div class="divider">or</div>

			<a href="/map" class="btn btn-ghost btn-sm"> View Public Map → </a>
		</div>
	</div>
</div>
