<svelte:head>
	<title>Settings - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Settings</h1>
		<p class="text-base-content/60">System configuration</p>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		<a
			href="/admin/settings/general"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
						/>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
						/>
					</svg>
					General Settings
				</h2>
				<p class="text-base-content/60">
					Configure general system settings like app name and support email.
				</p>
			</div>
		</a>

		<a
			href="/admin/settings/geoserver"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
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
					GeoServer
				</h2>
				<p class="text-base-content/60">
					Manage GeoServer connection parameters and workspace settings.
				</p>
			</div>
		</a>

		<a
			href="/admin/settings/email"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
						/>
					</svg>
					Email
				</h2>
				<p class="text-base-content/60">
					Configure SMTP settings for system notifications and alerts.
				</p>
			</div>
		</a>

		<a
			href="/admin/settings/security"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
						/>
					</svg>
					Security
				</h2>
				<p class="text-base-content/60">
					Manage authentication policies, sessions, and security protocols.
				</p>
			</div>
		</a>

		<a
			href="/admin/settings/plans"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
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
					Subscription Plans
				</h2>
				<p class="text-base-content/60">
					Define pricing tiers, resource quotas, and feature availability.
				</p>
			</div>
		</a>

		<a
			href="/admin/settings/payments"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
						/>
					</svg>
					Payment Gateways
				</h2>
				<p class="text-base-content/60">
					Configure Midtrans integration and manage payment methods.
				</p>
			</div>
		</a>

		<a
			href="/admin/settings/maintenance"
			class="group card h-full cursor-pointer border border-base-200 bg-base-100 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
		>
			<div class="card-body">
				<h2 class="card-title gap-2 transition-colors group-hover:text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-primary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
						/>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
						/>
					</svg>
					System Maintenance
				</h2>
				<p class="text-base-content/60">
					Backup database, view system logs, and manage maintenance mode.
				</p>
			</div>
		</a>
	</div>
</div>
