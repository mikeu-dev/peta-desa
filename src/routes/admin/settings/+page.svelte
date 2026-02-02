<svelte:head>
	<title>Settings - Peta Desa Admin</title>
</svelte:head>

<div class="page">
	<header class="page-header">
		<h1>Settings</h1>
		<p class="subtitle">System configuration</p>
	</header>

	<div class="settings-grid">
		<div class="card">
			<h2>🔧 General Settings</h2>
			<p>Configure general system settings.</p>
			<a href="/admin/settings/general" class="btn-secondary">Configure</a>
		</div>

		<div class="card">
			<h2>🗺️ GeoServer</h2>
			<p>Manage GeoServer connection and workspaces.</p>
			<a href="/admin/settings/geoserver" class="btn-secondary">Configure</a>
		</div>

		<div class="card">
			<h2>📧 Email</h2>
			<p>Configure email notifications.</p>
			<a href="/admin/settings/email" class="btn-secondary">Configure</a>
		</div>

		<div class="card">
			<h2>🔐 Security</h2>
			<p>Security and authentication settings.</p>
			<a href="/admin/settings/security" class="btn-secondary">Configure</a>
		</div>
	</div>
</div>

<style>
	.page {
		max-width: 1200px;
	}

	.page-header {
		margin-bottom: 2rem;
	}

	.page-header h1 {
		font-size: 2rem;
		font-weight: 700;
		color: #1e293b;
		margin: 0;
	}

	.subtitle {
		color: #64748b;
		margin: 0.25rem 0 0;
	}

	.settings-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 1.5rem;
	}

	.card {
		background: white;
		border-radius: 1rem;
		padding: 1.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.card h2 {
		font-size: 1.125rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 0.5rem;
	}

	.card p {
		color: #64748b;
		margin: 0 0 1rem;
		font-size: 0.875rem;
	}

	.btn-secondary {
		display: inline-block;
		padding: 0.5rem 1rem;
		background: #f1f5f9;
		color: #475569;
		border-radius: 0.5rem;
		text-decoration: none;
		font-size: 0.875rem;
		font-weight: 500;
		transition: all 0.2s ease;
	}

	.btn-secondary:hover {
		background: #e2e8f0;
	}
</style>
