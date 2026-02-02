<script lang="ts">
	import type { LayoutServerData } from './$types';
	import { page } from '$app/state';

	let { data, children }: { data: LayoutServerData; children: any } = $props();

	const navItems = [
		{ href: '/admin', label: 'Dashboard', icon: '📊' },
		{ href: '/admin/tenants', label: 'Tenants', icon: '🏢' },
		{ href: '/admin/users', label: 'Users', icon: '👥' },
		{ href: '/admin/layers', label: 'Layers', icon: '🗺️' },
		{ href: '/admin/settings', label: 'Settings', icon: '⚙️' }
	];

	function isActive(href: string): boolean {
		if (href === '/admin') {
			return page.url.pathname === '/admin';
		}
		return page.url.pathname.startsWith(href);
	}
</script>

<div class="admin-layout">
	<aside class="sidebar">
		<div class="logo">
			<h1>🗺️ Peta Desa</h1>
			<span class="subtitle">Admin Panel</span>
		</div>

		<nav class="nav-menu">
			{#each navItems as item}
				<a href={item.href} class="nav-item" class:active={isActive(item.href)}>
					<span class="icon">{item.icon}</span>
					<span class="label">{item.label}</span>
				</a>
			{/each}
		</nav>

		<div class="user-info">
			{#if data.user}
				<div class="user-card">
					<span class="avatar">👤</span>
					<div class="user-details">
						<span class="name">{data.user.name}</span>
						<span class="email">{data.user.email}</span>
					</div>
				</div>
				<form method="post" action="/admin?/logout">
					<button type="submit" class="logout-btn">Logout</button>
				</form>
			{/if}
		</div>
	</aside>

	<main class="main-content">
		{@render children()}
	</main>
</div>

<style>
	.admin-layout {
		display: flex;
		min-height: 100vh;
		background: #f8fafc;
	}

	.sidebar {
		width: 260px;
		background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
		color: white;
		display: flex;
		flex-direction: column;
		padding: 1.5rem;
		position: fixed;
		height: 100vh;
		overflow-y: auto;
	}

	.logo {
		padding-bottom: 1.5rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
		margin-bottom: 1.5rem;
	}

	.logo h1 {
		font-size: 1.5rem;
		font-weight: 700;
		margin: 0;
	}

	.logo .subtitle {
		font-size: 0.75rem;
		color: #94a3b8;
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}

	.nav-menu {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.nav-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		color: #cbd5e1;
		text-decoration: none;
		transition: all 0.2s ease;
	}

	.nav-item:hover {
		background: rgba(255, 255, 255, 0.1);
		color: white;
	}

	.nav-item.active {
		background: linear-gradient(90deg, #3b82f6 0%, #2563eb 100%);
		color: white;
		box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
	}

	.nav-item .icon {
		font-size: 1.25rem;
	}

	.nav-item .label {
		font-size: 0.875rem;
		font-weight: 500;
	}

	.user-info {
		margin-top: auto;
		padding-top: 1.5rem;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
	}

	.user-card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}

	.avatar {
		font-size: 2rem;
	}

	.user-details {
		display: flex;
		flex-direction: column;
	}

	.user-details .name {
		font-weight: 600;
		font-size: 0.875rem;
	}

	.user-details .email {
		font-size: 0.75rem;
		color: #94a3b8;
	}

	.logout-btn {
		width: 100%;
		padding: 0.5rem;
		background: rgba(239, 68, 68, 0.2);
		border: 1px solid rgba(239, 68, 68, 0.3);
		color: #fca5a5;
		border-radius: 0.375rem;
		cursor: pointer;
		font-size: 0.875rem;
		transition: all 0.2s ease;
	}

	.logout-btn:hover {
		background: rgba(239, 68, 68, 0.3);
		color: #fecaca;
	}

	.main-content {
		flex: 1;
		margin-left: 260px;
		padding: 2rem;
		min-height: 100vh;
	}
</style>
