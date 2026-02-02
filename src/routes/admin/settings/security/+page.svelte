<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Security Settings - Peta Desa Admin</title>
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
			<h1 class="text-2xl font-bold">Security & Access</h1>
			<p class="text-sm text-base-content/60">Hardening and authentication controls</p>
		</div>
	</div>

	<div class="card border border-base-200 bg-base-100 shadow-sm lg:w-2/3">
		<div class="card-body">
			<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">Authentication Policy</h2>

			<div class="form-control">
				<label class="label cursor-pointer justify-start gap-4">
					<span class="label-text font-bold">Require 2FA for Admins</span>
					<input type="checkbox" class="toggle toggle-primary" />
				</label>
			</div>

			<div class="divider"></div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="form-control">
					<label class="label" for="max_login_attempts">
						<span class="label-text font-bold">Max Login Attempts</span>
					</label>
					<input type="number" id="max_login_attempts" value="5" class="input-bordered input" />
				</div>
				<div class="form-control">
					<label class="label" for="session_timeout">
						<span class="label-text font-bold">Session Timeout (Minutes)</span>
					</label>
					<input type="number" id="session_timeout" value="60" class="input-bordered input" />
				</div>
			</div>

			<div class="mt-6 card-actions justify-end">
				<button class="btn btn-primary">Save Policy</button>
			</div>
		</div>
	</div>
</div>
