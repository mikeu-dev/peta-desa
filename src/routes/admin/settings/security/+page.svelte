<script lang="ts">
</script>

<svelte:head>
	<title>Security Settings - Peta Desa Admin</title>
</svelte:head>

<div class="space-y-6">
    <div class="flex items-center gap-4">
        <a href="/admin/settings" class="btn btn-circle btn-ghost btn-sm" aria-label="Back to Settings">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
        </a>
        <div>
             <h1 class="text-2xl font-bold">Security & Access</h1>
             <p class="text-sm text-base-content/60">Hardening and authentication controls</p>
        </div>
    </div>
    
    <div class="card bg-base-100 shadow-sm border border-base-200 lg:w-2/3">
        <div class="card-body">
             <h2 class="card-title text-base border-b border-base-200 pb-2 mb-4">Authentication Policy</h2>

             <div class="form-control">
                <label class="label cursor-pointer justify-start gap-4">
                    <span class="label-text font-bold">Require 2FA for Admins</span> 
                    <input type="checkbox" class="toggle toggle-primary" />
                </label>
             </div>

             <div class="divider"></div>

             <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="form-control">
                    <label class="label" for="max_login_attempts">
                        <span class="label-text font-bold">Max Login Attempts</span>
                    </label>
                    <input type="number" id="max_login_attempts" value="5" class="input input-bordered" />
                </div>
                 <div class="form-control">
                    <label class="label" for="session_timeout">
                        <span class="label-text font-bold">Session Timeout (Minutes)</span>
                    </label>
                    <input type="number" id="session_timeout" value="60" class="input input-bordered" />
                </div>
             </div>

            <div class="card-actions justify-end mt-6">
                <button class="btn btn-primary">Save Policy</button>
            </div>
        </div>
    </div>
</div>

	<div class="card bg-base-100 shadow-sm">
		<div class="card-body">
			<div class="alert alert-info">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					class="h-6 w-6 shrink-0 stroke-current"
					><path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					></path></svg
				>
				<span>Security configuration options will appear here.</span>
			</div>
		</div>
	</div>
</div>
