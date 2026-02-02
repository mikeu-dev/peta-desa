<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<svelte:head>
	<title>Layers - Peta Desa Admin</title>
</svelte:head>

<div class="page">
	<header class="page-header">
		<div class="header-content">
			<h1>Map Layers</h1>
			<p class="subtitle">Manage GIS layers</p>
		</div>
		<a href="/admin/layers/create" class="btn-primary">
			<span>➕</span> New Layer
		</a>
	</header>

	<div class="table-card">
		<table>
			<thead>
				<tr>
					<th>Name</th>
					<th>Type</th>
					<th>Tenant</th>
					<th>Public</th>
					<th>Published</th>
					<th>Created</th>
					<th>Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each data.layers as layer}
					<tr>
						<td class="name-cell">
							<span class="icon">
								{#if layer.geometryType === 'POINT'}📍
								{:else if layer.geometryType === 'LINESTRING'}〰️
								{:else}🔷{/if}
							</span>
							<div>
								<span class="layer-name">{layer.name}</span>
								<span class="layer-slug">{layer.slug}</span>
							</div>
						</td>
						<td>
							<span class="type-badge">{layer.geometryType}</span>
						</td>
						<td>{layer.tenantName}</td>
						<td>
							{#if layer.isPublic}
								<span class="badge success">✓ Public</span>
							{:else}
								<span class="badge">Private</span>
							{/if}
						</td>
						<td>
							{#if layer.isPublished}
								<span class="badge success">✓ Published</span>
							{:else}
								<span class="badge warning">Draft</span>
							{/if}
						</td>
						<td>{layer.createdAt}</td>
						<td class="actions-cell">
							<a href="/admin/layers/{layer.id}" class="action-link">View</a>
							<a href="/admin/layers/{layer.id}/edit" class="action-link">Edit</a>
							{#if !layer.isPublished}
								<form
									method="post"
									action="/admin/layers/{layer.id}?/publish"
									style="display:inline"
								>
									<button type="submit" class="action-link btn-link">Publish</button>
								</form>
							{/if}
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="7" class="empty-row"> No layers found. Create your first layer! </td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.page {
		max-width: 1400px;
	}

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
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

	.btn-primary {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1.25rem;
		background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
		color: white;
		border-radius: 0.5rem;
		text-decoration: none;
		font-weight: 500;
		transition: all 0.2s ease;
	}

	.btn-primary:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
	}

	.table-card {
		background: white;
		border-radius: 1rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		overflow: hidden;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th {
		text-align: left;
		padding: 1rem;
		background: #f8fafc;
		font-weight: 600;
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #64748b;
		border-bottom: 1px solid #e2e8f0;
	}

	td {
		padding: 1rem;
		border-bottom: 1px solid #f1f5f9;
		color: #1e293b;
	}

	.name-cell {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.name-cell .icon {
		font-size: 1.5rem;
	}

	.layer-name {
		display: block;
		font-weight: 500;
	}

	.layer-slug {
		display: block;
		font-size: 0.75rem;
		color: #94a3b8;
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

	.badge {
		display: inline-block;
		padding: 0.25rem 0.75rem;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 500;
		background: #f1f5f9;
		color: #64748b;
	}

	.badge.success {
		background: #dcfce7;
		color: #16a34a;
	}

	.badge.warning {
		background: #fef3c7;
		color: #d97706;
	}

	.actions-cell {
		display: flex;
		gap: 1rem;
		align-items: center;
	}

	.action-link {
		color: #3b82f6;
		text-decoration: none;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.action-link:hover {
		text-decoration: underline;
	}

	.btn-link {
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
	}

	.empty-row {
		text-align: center;
		color: #94a3b8;
		padding: 3rem !important;
	}
</style>
