<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<svelte:head>
	<title>Users - Peta Desa Admin</title>
</svelte:head>

<div class="page">
	<header class="page-header">
		<div class="header-content">
			<h1>Users</h1>
			<p class="subtitle">Manage system users</p>
		</div>
		<a href="/admin/users/create" class="btn-primary">
			<span>➕</span> New User
		</a>
	</header>

	<div class="table-card">
		<table>
			<thead>
				<tr>
					<th>Name</th>
					<th>Email</th>
					<th>Tenant</th>
					<th>Status</th>
					<th>Last Login</th>
					<th>Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each data.users as user}
					<tr>
						<td class="name-cell">
							<span class="avatar">👤</span>
							{user.name}
						</td>
						<td>{user.email}</td>
						<td>{user.tenantName || 'Global'}</td>
						<td>
							<span class="status-badge" class:active={user.status === 'active'}>
								{user.status}
							</span>
						</td>
						<td>{user.lastLogin || 'Never'}</td>
						<td class="actions-cell">
							<a href="/admin/users/{user.id}" class="action-link">View</a>
							<a href="/admin/users/{user.id}/edit" class="action-link">Edit</a>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="6" class="empty-row"> No users found. </td>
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

	.avatar {
		font-size: 1.5rem;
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
