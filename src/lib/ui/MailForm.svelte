<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from '../../routes/(web)/$types';
	import Button from './Button.svelte';

	let {
		formRef = $bindable(),
		form
	}: {
		formRef: HTMLFormElement | undefined;
		form: ActionData;
	} = $props();
</script>

<form bind:this={formRef} method="post" {@attach enhance()}>
	<div class="company" aria-hidden="true">
		<label for="company">Company</label>
		<input id="company" name="company" type="text" tabindex="-1" autocomplete="off" value="" />
	</div>
	<label for="from">
		<span>From <sup class="required">*</sup></span>
		<input
			class={{ error: !!form?.errors?.from?.length }}
			id="from"
			name="from"
			type="email"
			required
			maxlength="320"
			autocomplete="email"
			placeholder="FRODOBAGGINS@GMAIL.COM"
			value={form?.values?.from ?? ''}
		/>
	</label>
	<label for="subject">
		<span>Subject <sup class="required">*</sup></span>
		<input
			class={{ error: !!form?.errors?.subject?.length }}
			id="subject"
			name="subject"
			type="text"
			required
			minlength="2"
			maxlength="120"
			placeholder="GIVE IT A CATCHY TITLE"
			value={form?.values?.subject ?? ''}
		/>
	</label>
	<label for="message">
		<span>Message <sup class="required">*</sup></span>
		<textarea
			class={{ error: !!form?.errors?.message?.length }}
			id="message"
			name="message"
			required
			minlength="10"
			maxlength="5000"
			placeholder="PUT YOUR THOUGHTS HERE"
			>{form?.values?.message ?? ''}</textarea>
	</label>
	<div class="submit-container">
		<Button type="submit">Send</Button>
		{#if form?.success}
			<p>THANK YOU FOR YOUR MESSAGE, I WILL TRY TO GET BACK TO YOU AS SOON AS POSSIBLE :)</p>
		{:else if form?.message}
			<p class="error" role="alert">{form.message}</p>
		{/if}
	</div>
</form>

<style>
	.company {
		position: absolute;
		left: -9999px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}

	label,
	input,
	textarea,
	input::placeholder,
	textarea::placeholder {
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
		font-size: 1rem;
		font-style: normal;
		font-weight: 700;
		line-height: normal;
		letter-spacing: 0.08rem;
	}

	label {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		text-transform: uppercase;
	}

	.required {
		color: hsla(0, 100%, 50%, 1);
	}

	input,
	textarea {
		background-color: transparent;
		display: flex;
		padding: 1rem 0.75rem;
		align-items: center;
		gap: 0.625rem;
		align-self: stretch;
		border: 1px solid currentColor;

		color: currentColor;
	}

	textarea {
		min-height: 8rem;
		font-size: 1.125rem;
		line-height: 1.5;
		resize: vertical;
	}

	input::placeholder,
	textarea::placeholder {
		color: #b0b0b0;
	}

	input:focus-visible,
	textarea:focus-visible {
		outline: 1px solid hsla(110, 92%, 56%, 1);
		border-color: hsla(110, 92%, 56%, 1);
	}

	.error {
		border-color: hsla(0, 100%, 50%, 1);
	}

	.submit-container {
		display: flex;
		gap: 1.5rem;
	}

	.submit-container p {
		color: #4af626;
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
		font-size: 1.25rem;
		font-style: normal;
		font-weight: 700;
		line-height: 1.5rem; /* 120% */
		letter-spacing: 0.1rem;
	}

	.submit-container p.error {
		color: #ff8b87;
	}
</style>
