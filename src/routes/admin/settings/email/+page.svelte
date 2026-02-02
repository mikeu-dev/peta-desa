<script lang="ts">
</script>

<svelte:head>
	<title>Email Settings - Peta Desa Admin</title>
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
			<h1 class="text-2xl font-bold">Email Configuration</h1>
			<p class="text-sm text-base-content/60">SMTP settings for outgoing mail</p>
		</div>
	</div>

	<div class="card border border-base-200 bg-base-100 shadow-sm lg:w-2/3">
		<div class="card-body">
			<h2 class="mb-4 card-title border-b border-base-200 pb-2 text-base">SMTP Server</h2>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="form-control col-span-2 md:col-span-1">
					<label class="label" for="smtp_host">
						<span class="label-text font-bold">SMTP Host</span>
					</label>
					<input
						type="text"
						id="smtp_host"
						placeholder="smtp.gmail.com"
						class="input-bordered input"
					/>
				</div>
				<div class="form-control col-span-2 md:col-span-1">
					<label class="label" for="smtp_port">
						<span class="label-text font-bold">Port</span>
					</label>
					<input type="number" id="smtp_port" placeholder="587" class="input-bordered input" />
				</div>
			</div>

			<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
				<div class="form-control">
					<label class="label" for="smtp_user">
						<span class="label-text font-bold">Username / Email</span>
					</label>
					<input
						type="text"
						id="smtp_user"
						placeholder="notifications@petadesa.id"
						class="input-bordered input"
					/>
				</div>
				<div class="form-control">
					<label class="label" for="smtp_pass">
						<span class="label-text font-bold">Password / App Key</span>
					</label>
					<input
						type="password"
						id="smtp_pass"
						placeholder="••••••••"
						class="input-bordered input"
					/>
				</div>
			</div>

			<div class="form-control mt-4">
				<label class="label" for="sender_name">
					<span class="label-text font-bold">Sender Name</span>
				</label>
				<input
					type="text"
					id="sender_name"
					placeholder="Peta Desa Support"
					class="input-bordered input"
				/>
			</div>

			<div class="mt-6 card-actions flex items-center justify-end gap-2">
				<button class="btn btn-ghost">Send Test Email</button>
				<button class="btn btn-primary">Save Changes</button>
			</div>
		</div>
	</div>

	<div class="card bg-base-100 shadow-sm">
		<div class="card-body">
			<div class="alert alert-info">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					class="h-6 w-6 shrink-0 stroke-current"
					><path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					></path></svg
				>
				<span>Email configuration options will appear here.</span>
			</div>
		</div>
	</div>
</div>
