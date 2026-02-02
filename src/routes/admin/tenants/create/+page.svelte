<script lang="ts">
	import { enhance } from '$app/forms';

	let { form }: { form: any } = $props();
</script>

<svelte:head>
	<title>Create Tenant - Peta Desa Admin</title>
</svelte:head>

<div class="page">
	<header class="page-header">
		<a href="/admin/tenants" class="back-link">← Back to Tenants</a>
		<h1>Create New Tenant</h1>
		<p class="subtitle">Add a new tenant organization</p>
	</header>

	{#if form?.message}
		<div class="error-message">{form.message}</div>
	{/if}

	<div class="form-card">
		<form method="post" use:enhance>
			<div class="form-group">
				<label for="name">Tenant Name *</label>
				<input
					type="text"
					id="name"
					name="name"
					placeholder="Desa Contoh"
					required
					value={form?.data?.name ?? ''}
				/>
			</div>

			<div class="form-group">
				<label for="slug">Slug *</label>
				<input
					type="text"
					id="slug"
					name="slug"
					placeholder="desa-contoh"
					required
					pattern="[a-z0-9-]+"
					value={form?.data?.slug ?? ''}
				/>
				<span class="hint">URL-friendly identifier (lowercase, no spaces)</span>
			</div>

			<div class="form-group">
				<label for="domain">Custom Domain</label>
				<input
					type="text"
					id="domain"
					name="domain"
					placeholder="desa-contoh.example.com"
					value={form?.data?.domain ?? ''}
				/>
				<span class="hint">Optional custom domain for this tenant</span>
			</div>

			<div class="form-group">
				<label for="status">Status</label>
				<select id="status" name="status">
					<option value="active">Active</option>
					<option value="suspended">Suspended</option>
					<option value="archived">Archived</option>
				</select>
			</div>

			<div class="form-actions">
				<a href="/admin/tenants" class="btn-secondary">Cancel</a>
				<button type="submit" class="btn-primary">Create Tenant</button>
			</div>
		</form>
	</div>
</div>

<style>
	.page {
		max-width: 600px;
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

	.error-message {
		background: #fef2f2;
		border: 1px solid #fecaca;
		color: #dc2626;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		margin-bottom: 1.5rem;
	}

	.form-card {
		background: white;
		border-radius: 1rem;
		padding: 2rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.form-group {
		margin-bottom: 1.5rem;
	}

	.form-group label {
		display: block;
		font-size: 0.875rem;
		font-weight: 500;
		color: #374151;
		margin-bottom: 0.5rem;
	}

	.form-group input,
	.form-group select {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 1px solid #d1d5db;
		border-radius: 0.5rem;
		font-size: 1rem;
		transition: all 0.2s ease;
		box-sizing: border-box;
	}

	.form-group input:focus,
	.form-group select:focus {
		outline: none;
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.hint {
		display: block;
		font-size: 0.75rem;
		color: #94a3b8;
		margin-top: 0.25rem;
	}

	.form-actions {
		display: flex;
		gap: 1rem;
		justify-content: flex-end;
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid #e2e8f0;
	}

	.btn-primary {
		padding: 0.75rem 1.5rem;
		background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
		color: white;
		border: none;
		border-radius: 0.5rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn-primary:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
	}

	.btn-secondary {
		padding: 0.75rem 1.5rem;
		background: #f1f5f9;
		color: #475569;
		border-radius: 0.5rem;
		text-decoration: none;
		font-weight: 500;
		transition: all 0.2s ease;
	}

	.btn-secondary:hover {
		background: #e2e8f0;
	}
</style>
