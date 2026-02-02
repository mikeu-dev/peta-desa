<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<svelte:head>
	<title>Tenants - Peta Desa Admin</title>
</svelte:head>

<div class="page">
	<header class="page-header">
		<div class="header-content">
			<h1>Tenants</h1>
			<p class="subtitle">Manage tenant organizations</p>
		</div>
		<a href="/admin/tenants/create" class="btn-primary">
			<span>➕</span> New Tenant
		</a>
	</header>

	<div class="table-card">
		<table>
			<thead>
				<tr>
					<th>Name</th>
					<th>Slug</th>
					<th>Domain</th>
					<th>Status</th>
					<th>Created</th>
					<th>Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each data.tenants as tenant}
					<tr>
						<td class="name-cell">
							<span class="icon">🏢</span>
							{tenant.name}
						</td>
						<td><code>{tenant.slug}</code></td>
						<td>{tenant.domain || '-'}</td>
						<td>
							<span class="status-badge" class:active={tenant.status === 'active'}>
								{tenant.status}
							</span>
						</td>
						<td>{tenant.createdAt}</td>
						<td class="actions-cell">
							<a href="/admin/tenants/{tenant.id}" class="action-link">View</a>
							<a href="/admin/tenants/{tenant.id}/edit" class="action-link">Edit</a>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="6" class="empty-row"> No tenants found. Create your first tenant! </td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.page {
		max-width: 1200px;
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
		font-weight: 500;
	}

	.name-cell .icon {
		font-size: 1.25rem;
	}

	code {
		background: #f1f5f9;
		padding: 0.25rem 0.5rem;
		border-radius: 0.25rem;
		font-size: 0.875rem;
	}

	.status-badge {
		display: inline-block;
		padding: 0.25rem 0.75rem;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 500;
		background: #fef3c7;
		color: #d97706;
	}

	.status-badge.active {
		background: #dcfce7;
		color: #16a34a;
	}

	.actions-cell {
		display: flex;
		gap: 1rem;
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

	.empty-row {
		text-align: center;
		color: #94a3b8;
		padding: 3rem !important;
	}
</style>
