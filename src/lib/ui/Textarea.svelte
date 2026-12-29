<script lang="ts">
	import Label from './Label.svelte';

	let {
		name,
		label,
		placeholder,
		value = '',
		required = false,
		error = false
	}: {
		name: string;
		label: string;
		placeholder: string;
		value?: string;
		required?: boolean;
		error?: boolean;
	} = $props();
</script>

<Label {label} {required} {name}>
	<textarea class={{ error }} {name} {placeholder} {required}>{value}</textarea>
</Label>

<style>
	textarea {
		color: currentColor;
		background-color: transparent;
		display: flex;
		padding: 1rem 0.75rem;
		align-items: center;
		font-size: 1rem;
		letter-spacing: 0.08rem;
		font-weight: 700;
		line-height: 1rem;
		gap: 0.625rem;
		align-self: stretch;
		border: 1px solid currentColor;
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
	}

	textarea:focus-visible {
		outline: 1px solid hsla(110, 92%, 56%, 1);
		border-color: hsla(110, 92%, 56%, 1);
	}

	textarea::placeholder {
		color: #b0b0b0;
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
		font-size: 1rem;
		font-style: normal;
		font-weight: 700;
		line-height: normal;
		letter-spacing: 0.08rem;
	}

	.error {
		border-color: hsla(0, 100%, 50%, 1);
	}
</style>
