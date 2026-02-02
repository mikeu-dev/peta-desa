<script lang="ts">
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();

	const stats = $derived([
		{ label: 'Total Tenants', value: data.stats.tenants, icon: '🏢', color: '#3b82f6' },
		{ label: 'Total Users', value: data.stats.users, icon: '👥', color: '#10b981' },
		{ label: 'Total Layers', value: data.stats.layers, icon: '🗺️', color: '#f59e0b' },
		{ label: 'Total Features', value: data.stats.features, icon: '📍', color: '#8b5cf6' }
	]);
</script>

<svelte:head>
	<title>Dashboard - Peta Desa Admin</title>
</svelte:head>

<div class="dashboard">
	<header class="page-header">
		<h1>Dashboard</h1>
		<p class="subtitle">Overview sistem Peta Desa</p>
	</header>

	<div class="stats-grid">
		{#each stats as stat}
			<div class="stat-card" style="--accent-color: {stat.color}">
				<div class="stat-icon">{stat.icon}</div>
				<div class="stat-content">
					<span class="stat-value">{stat.value.toLocaleString()}</span>
					<span class="stat-label">{stat.label}</span>
				</div>
			</div>
		{/each}
	</div>

	<div class="content-grid">
		<div class="card">
			<h2>🚀 Quick Actions</h2>
			<div class="quick-actions">
				<a href="/admin/tenants/create" class="action-btn">
					<span class="icon">➕</span>
					<span>New Tenant</span>
				</a>
				<a href="/admin/layers/create" class="action-btn">
					<span class="icon">🗺️</span>
					<span>New Layer</span>
				</a>
				<a href="/admin/users/create" class="action-btn">
					<span class="icon">👤</span>
					<span>New User</span>
				</a>
			</div>
		</div>

		<div class="card">
			<h2>📊 Recent Activity</h2>
			<div class="activity-list">
				{#if data.recentActivity.length === 0}
					<p class="empty-state">No recent activity</p>
				{:else}
					{#each data.recentActivity as activity}
						<div class="activity-item">
							<span class="activity-action">{activity.action}</span>
							<span class="activity-entity">{activity.entity}</span>
							<span class="activity-time">{activity.createdAt}</span>
						</div>
					{/each}
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.dashboard {
		max-width: 1400px;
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

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 1.5rem;
		margin-bottom: 2rem;
	}

	.stat-card {
		background: white;
		border-radius: 1rem;
		padding: 1.5rem;
		display: flex;
		align-items: center;
		gap: 1rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		border-left: 4px solid var(--accent-color);
		transition:
			transform 0.2s ease,
			box-shadow 0.2s ease;
	}

	.stat-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	}

	.stat-icon {
		font-size: 2.5rem;
	}

	.stat-content {
		display: flex;
		flex-direction: column;
	}

	.stat-value {
		font-size: 1.75rem;
		font-weight: 700;
		color: #1e293b;
	}

	.stat-label {
		font-size: 0.875rem;
		color: #64748b;
	}

	.content-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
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
		margin: 0 0 1rem;
	}

	.quick-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.action-btn {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
		color: white;
		border-radius: 0.5rem;
		text-decoration: none;
		font-size: 0.875rem;
		font-weight: 500;
		transition: all 0.2s ease;
	}

	.action-btn:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
	}

	.activity-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.activity-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		background: #f8fafc;
		border-radius: 0.5rem;
	}

	.activity-action {
		font-weight: 500;
		color: #1e293b;
	}

	.activity-entity {
		color: #64748b;
		flex: 1;
	}

	.activity-time {
		font-size: 0.75rem;
		color: #94a3b8;
	}

	.empty-state {
		text-align: center;
		color: #94a3b8;
		padding: 2rem;
	}
</style>
