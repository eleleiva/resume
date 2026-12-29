<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		name,
		label,
		required = false,
		children
	}: { name: string; label: string; required?: boolean; children: Snippet } = $props();
</script>

<label for={name}>
	<span>
		{label}
		{#if required}
			<sup class="required">*</sup>
		{/if}
	</span>
	{@render children()}
</label>

<style>
	label {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		text-transform: uppercase;

		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
		font-size: 1rem;
		font-style: normal;
		font-weight: 700;
		line-height: normal;
		letter-spacing: 0.08rem;
	}

	.required {
		color: hsla(0, 100%, 50%, 1);
	}
</style>
