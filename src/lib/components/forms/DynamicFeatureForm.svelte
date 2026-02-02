<script lang="ts">
	import { enhance } from '$app/forms';

	let {
		schema,
		initialData = {},
		onSubmit,
		onCancel
	} = $props<{
		schema: any[];
		initialData?: any;
		onSubmit: (data: any) => void;
		onCancel: () => void;
	}>();

	let formData = $state({ ...initialData });

	$effect(() => {
		formData = { ...initialData };
	});

	function handleSubmit(e: Event) {
		e.preventDefault();
		onSubmit(formData);
	}
</script>

<form onsubmit={handleSubmit} class="space-y-4">
	{#each schema as field}
		<div class="form-control w-full">
			<label class="label" for={field.fieldName}>
				<span class="label-text">{field.displayName}</span>
				{#if field.isRequired}
					<span class="label-text-alt text-error">*</span>
				{/if}
			</label>

			{#if field.fieldType === 'text'}
				<input
					id={field.fieldName}
					type="text"
					bind:value={formData[field.fieldName]}
					class="input-bordered input w-full"
					required={field.isRequired}
				/>
			{:else if field.fieldType === 'number'}
				<input
					type="number"
					bind:value={formData[field.fieldName]}
					class="input-bordered input w-full"
					required={field.isRequired}
				/>
			{:else if field.fieldType === 'date'}
				<input
					type="date"
					bind:value={formData[field.fieldName]}
					class="input-bordered input w-full"
					required={field.isRequired}
				/>
			{:else if field.fieldType === 'select'}
				<select
					bind:value={formData[field.fieldName]}
					class="select-bordered select w-full"
					required={field.isRequired}
				>
					<option disabled selected value="">Pilih opsi</option>
					{#if field.options && field.options.values}
						{#each field.options.values as option}
							<option value={option}>{option}</option>
						{/each}
					{/if}
				</select>
			{/if}
		</div>
	{/each}

	{#if schema.length === 0}
		<div class="alert">
			<span class="text-sm opacity-60"
				>Tidak ada atribut khusus didefinisikan untuk layer ini (Schema kosong).</span
			>
		</div>
	{/if}

	<div class="modal-action">
		<button type="button" class="btn btn-ghost" onclick={onCancel}>Batal</button>
		<button type="submit" class="btn btn-primary">Simpan</button>
	</div>
</form>
