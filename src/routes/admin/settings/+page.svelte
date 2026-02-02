<svelte:head>
	<title>Settings - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Settings</h1>
		<p class="text-base-content/60">System configuration</p>
	</div>

	<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title">🔧 General Settings</h2>
				<p class="text-base-content/60">Configure general system settings.</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/admin/settings/general" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>

		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title">🗺️ GeoServer</h2>
				<p class="text-base-content/60">Manage GeoServer connection and workspaces.</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/admin/settings/geoserver" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>

		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title">📧 Email</h2>
				<p class="text-base-content/60">Configure email notifications.</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/admin/settings/email" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>

		<div class="card bg-base-100 shadow-sm">
			<div class="card-body">
				<h2 class="card-title">🔐 Security</h2>
				<p class="text-base-content/60">Security and authentication settings.</p>
				<div class="mt-4 card-actions justify-end">
					<a href="/admin/settings/security" class="btn btn-ghost btn-sm">Configure</a>
				</div>
			</div>
		</div>
	</div>
</div>
