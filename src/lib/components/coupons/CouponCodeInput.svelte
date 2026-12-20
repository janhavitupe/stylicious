<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';

	/*
	 * "Play your own card": type a code and apply it. The parent does the
	 * applying and hands back an error message (or null), which is shown under
	 * the field, linked with aria-describedby and announced.
	 */
	let { onapply }: { onapply: (raw: string) => string | null } = $props();

	let value = $state('');
	let error = $state<string | null>(null);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		error = onapply(value);
	}
</script>

<form class="code-form" onsubmit={submit} novalidate>
	<label for="coupon-code">Play your own card</label>
	<div class="row">
		<input
			id="coupon-code"
			type="text"
			bind:value
			oninput={() => (error = null)}
			placeholder="e.g. STYLE15"
			autocomplete="off"
			autocapitalize="characters"
			spellcheck="false"
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? 'coupon-code-error' : undefined}
		/>
		<Button type="submit" variant="secondary">Apply</Button>
	</div>
	<p id="coupon-code-error" class="error" role="alert">{error ?? ''}</p>
</form>

<style>
	.code-form {
		display: grid;
		gap: var(--space-2);
		max-width: 480px;
	}

	label {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-lg);
	}

	.row {
		display: flex;
		gap: var(--space-2);
	}

	input {
		flex: 1;
		min-width: 0;
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--surface);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	input::placeholder {
		text-transform: none;
		letter-spacing: 0;
		color: var(--cream-muted);
	}

	input[aria-invalid='true'] {
		border-color: var(--coral);
	}

	/* Always in the page (empty when fine), so the live region is ready when an error arrives. */
	.error {
		min-height: 1.5em;
		color: var(--coral-ink);
		font-size: var(--text-sm);
	}
</style>
