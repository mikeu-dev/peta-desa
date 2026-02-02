<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	let { data, form }: { data: PageServerData; form: any } = $props();
</script>

<svelte:head>
	<title>{data.layer.name} - Peta Desa Admin</title>
</svelte:head>

<div class="page">
	<header class="page-header">
		<a href="/admin/layers" class="back-link">← Back to Layers</a>
		<div class="header-content">
			<div class="title-row">
				<span class="icon">
					{#if data.layer.geometryType === 'POINT'}📍
					{:else if data.layer.geometryType === 'LINESTRING'}〰️
					{:else}🔷{/if}
				</span>
				<h1>{data.layer.name}</h1>
				<span class="type-badge">{data.layer.geometryType}</span>
			</div>
			<p class="subtitle">Slug: <code>{data.layer.slug}</code></p>
		</div>
	</header>

	{#if form?.message}
		<div class="alert" class:success={form.success} class:error={!form.success}>
			{form.message}
		</div>
	{/if}

	<div class="content-grid">
		<div class="card info-card">
			<h2>Layer Information</h2>
			<dl>
				<dt>Tenant</dt>
				<dd>{data.layer.tenantName || 'Unknown'}</dd>

				<dt>SRID</dt>
				<dd>EPSG:{data.layer.srid}</dd>

				<dt>Public</dt>
				<dd>
					{#if data.layer.isPublic}
						<span class="badge success">✓ Yes</span>
					{:else}
						<span class="badge">No</span>
					{/if}
				</dd>

				<dt>Versioned</dt>
				<dd>
					{#if data.layer.isVersioned}
						<span class="badge success">✓ Yes</span>
					{:else}
						<span class="badge">No</span>
					{/if}
				</dd>

				<dt>Created</dt>
				<dd>{data.layer.createdAt}</dd>
			</dl>

			<div class="card-actions">
				<a href="/admin/layers/{data.layer.id}/edit" class="btn-secondary">Edit Layer</a>
			</div>
		</div>

		<div class="card geoserver-card">
			<h2>🗺️ GeoServer Status</h2>

			{#if data.geoserverStatus.published}
				<div class="status-box success">
					<span class="status-icon">✓</span>
					<div>
						<strong>Published to GeoServer</strong>
						<p>Layer is available via WMS/WFS</p>
					</div>
				</div>

				<div class="service-urls">
					<div class="url-item">
						<span class="label">WMS URL:</span>
						<code>{data.geoserverStatus.wmsUrl}</code>
					</div>
					<div class="url-item">
						<span class="label">WFS URL:</span>
						<code>{data.geoserverStatus.wfsUrl}</code>
					</div>
				</div>

				<form method="post" action="?/unpublish" use:enhance>
					<button type="submit" class="btn-danger">Unpublish from GeoServer</button>
				</form>
			{:else}
				<div class="status-box warning">
					<span class="status-icon">⚠️</span>
					<div>
						<strong>Not Published</strong>
						<p>Layer is not available on GeoServer</p>
					</div>
				</div>

				<form method="post" action="?/publish" use:enhance>
					<button type="submit" class="btn-primary"> 🚀 Publish to GeoServer </button>
				</form>
			{/if}
		</div>

		<div class="card features-card">
			<h2>📊 Features</h2>
			<div class="stats">
				<div class="stat">
					<span class="stat-value">{data.featureCount}</span>
					<span class="stat-label">Total Features</span>
				</div>
			</div>

			<div class="card-actions">
				<a href="/admin/layers/{data.layer.id}/features" class="btn-secondary"> View Features </a>
				<a href="/admin/layers/{data.layer.id}/import" class="btn-secondary"> Import Data </a>
			</div>
		</div>
	</div>
</div>

<style>
	.page {
		max-width: 1000px;
	}

	.page-header {
		margin-bottom: 2rem;
	}

	.back-link {
		display: inline-block;
		color: #64748b;
		text-decoration: none;
		font-size: 0.875rem;
		margin-bottom: 0.5rem;
	}

	.back-link:hover {
		color: #3b82f6;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.title-row .icon {
		font-size: 2rem;
	}

	.page-header h1 {
		font-size: 2rem;
		font-weight: 700;
		color: #1e293b;
		margin: 0;
	}

	.type-badge {
		display: inline-block;
		padding: 0.25rem 0.5rem;
		background: #e0e7ff;
		color: #4338ca;
		border-radius: 0.25rem;
		font-size: 0.75rem;
		font-weight: 500;
	}

	.subtitle {
		color: #64748b;
		margin: 0.5rem 0 0;
	}

	.subtitle code {
		background: #f1f5f9;
		padding: 0.25rem 0.5rem;
		border-radius: 0.25rem;
	}

	.alert {
		padding: 1rem;
		border-radius: 0.5rem;
		margin-bottom: 1.5rem;
	}

	.alert.success {
		background: #dcfce7;
		border: 1px solid #86efac;
		color: #166534;
	}

	.alert.error {
		background: #fef2f2;
		border: 1px solid #fecaca;
		color: #dc2626;
	}

	.content-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1.5rem;
	}

	.card {
		background: white;
		border-radius: 1rem;
		padding: 1.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.card h2 {
		font-size: 1rem;
		font-weight: 600;
		color: #1e293b;
		margin: 0 0 1rem;
	}

	dl {
		margin: 0;
	}

	dt {
		font-size: 0.75rem;
		color: #64748b;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		margin-top: 1rem;
	}

	dt:first-child {
		margin-top: 0;
	}

	dd {
		margin: 0.25rem 0 0;
		color: #1e293b;
		font-weight: 500;
	}

	.badge {
		display: inline-block;
		padding: 0.25rem 0.5rem;
		border-radius: 0.25rem;
		font-size: 0.75rem;
		font-weight: 500;
		background: #f1f5f9;
		color: #64748b;
	}

	.badge.success {
		background: #dcfce7;
		color: #16a34a;
	}

	.status-box {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		padding: 1rem;
		border-radius: 0.5rem;
		margin-bottom: 1rem;
	}

	.status-box.success {
		background: #dcfce7;
	}

	.status-box.warning {
		background: #fef3c7;
	}

	.status-icon {
		font-size: 1.5rem;
	}

	.status-box strong {
		display: block;
		color: #1e293b;
	}

	.status-box p {
		margin: 0.25rem 0 0;
		font-size: 0.875rem;
		color: #64748b;
	}

	.service-urls {
		margin-bottom: 1rem;
	}

	.url-item {
		margin-bottom: 0.5rem;
	}

	.url-item .label {
		display: block;
		font-size: 0.75rem;
		color: #64748b;
	}

	.url-item code {
		display: block;
		background: #f1f5f9;
		padding: 0.5rem;
		border-radius: 0.25rem;
		font-size: 0.75rem;
		word-break: break-all;
	}

	.stats {
		display: flex;
		gap: 2rem;
	}

	.stat {
		text-align: center;
	}

	.stat-value {
		display: block;
		font-size: 2rem;
		font-weight: 700;
		color: #1e293b;
	}

	.stat-label {
		font-size: 0.875rem;
		color: #64748b;
	}

	.card-actions {
		display: flex;
		gap: 0.75rem;
		margin-top: 1.5rem;
		padding-top: 1rem;
		border-top: 1px solid #e2e8f0;
	}

	.btn-primary {
		width: 100%;
		padding: 0.75rem 1rem;
		background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
		color: white;
		border: none;
		border-radius: 0.5rem;
		font-weight: 500;
		cursor: pointer;
	}

	.btn-primary:hover {
		box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
	}

	.btn-secondary {
		padding: 0.5rem 1rem;
		background: #f1f5f9;
		color: #475569;
		border-radius: 0.5rem;
		text-decoration: none;
		font-size: 0.875rem;
	}

	.btn-secondary:hover {
		background: #e2e8f0;
	}

	.btn-danger {
		width: 100%;
		padding: 0.75rem 1rem;
		background: #fef2f2;
		color: #dc2626;
		border: 1px solid #fecaca;
		border-radius: 0.5rem;
		font-weight: 500;
		cursor: pointer;
	}

	.btn-danger:hover {
		background: #fee2e2;
	}
</style>
