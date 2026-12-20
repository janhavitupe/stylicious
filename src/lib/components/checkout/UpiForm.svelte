<script lang="ts">
	import TextField from '#lib/components/ui/TextField.svelte';
	import { isValidUpiId } from '#lib/domain/payment-rules.ts';
	import type { UpiApp } from '#lib/domain/types.ts';
	import { checkout } from '#lib/state/checkout.svelte.ts';
	import { UPI_APP_NAMES, UPI_ID_ERROR } from '#lib/utils/checkout-copy.ts';

	/* UPI: tap an app tile, or type a UPI ID. Typing an ID un-picks the tile. */

	const APPS: UpiApp[] = ['gpay', 'phonepe', 'paytm'];

	let touched = $state(false);

	let error = $derived(
		touched && checkout.upiId.trim() !== '' && !isValidUpiId(checkout.upiId) ? UPI_ID_ERROR : null
	);

	function setUpiId(value: string) {
		checkout.upiId = value;
		if (value.trim() !== '') checkout.upiApp = null;
	}
</script>

<div class="upi">
	<div class="apps" role="group" aria-label="Pay with a UPI app">
		{#each APPS as app (app)}
			<button
				type="button"
				class="app"
				aria-pressed={checkout.upiApp === app}
				onclick={() => checkout.toggleUpiApp(app)}
			>
				<span class="mark" aria-hidden="true">{UPI_APP_NAMES[app][0]}</span>
				{UPI_APP_NAMES[app]}
			</button>
		{/each}
	</div>

	{#if checkout.upiApp}
		<p class="note" aria-live="polite">
			You’ll approve the payment in {UPI_APP_NAMES[checkout.upiApp]}.
		</p>
	{/if}

	<p class="or" aria-hidden="true"><span>or</span></p>

	<TextField
		id="upi-id"
		label="Enter UPI ID"
		placeholder="name@bank"
		autocomplete="off"
		autocapitalize="none"
		spellcheck={false}
		bind:value={() => checkout.upiId, setUpiId}
		{error}
		onblur={() => (touched = true)}
	/>
</div>

<style>
	.upi {
		display: grid;
		gap: var(--space-3);
	}

	.apps {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-2);
	}

	.app {
		display: grid;
		justify-items: center;
		gap: var(--space-2);
		min-height: 88px;
		padding: var(--space-3) var(--space-1);
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--night);
		color: var(--cream);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
	}

	.app:hover {
		border-color: var(--cream-muted);
	}

	.app[aria-pressed='true'] {
		border-color: var(--cream);
		box-shadow: inset 0 0 0 1px var(--cream);
	}

	.mark {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius-pill);
		background: var(--surface-raised);
		font-weight: 800;
	}

	.app[aria-pressed='true'] .mark {
		background: var(--cream);
		color: var(--night);
	}

	.note {
		color: var(--note-green);
		font-size: var(--text-sm);
	}

	.or {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		color: var(--cream-muted);
		font-size: var(--text-sm);
	}

	.or::before,
	.or::after {
		content: '';
		flex: 1;
		border-top: 1px solid var(--line);
	}
</style>
