<script lang="ts">
	import TextField from '#lib/components/ui/TextField.svelte';
	import { cardNumberError, validateCard, type CardErrors } from '#lib/domain/payment-rules.ts';
	import { checkout } from '#lib/state/checkout.svelte.ts';
	import {
		CARD_LENGTH,
		detectBrand,
		digitsOnly,
		formatCardNumber,
		formatExpiry
	} from '#lib/utils/card.ts';
	import { BRAND_NAMES, cardErrorText } from '#lib/utils/checkout-copy.ts';

	/*
	 * Card details. Digits are grouped in fours as they are typed, the brand
	 * appears once it is recognisable, and each field moves focus on to the
	 * next when it is complete. Errors show after a field is left.
	 * Nothing here is saved; see checkout.completePayment().
	 */

	type Field = keyof CardErrors;

	let touched = $state<Record<Field, boolean>>({
		number: false,
		expiry: false,
		cvv: false,
		name: false
	});

	let expiryInput = $state<HTMLInputElement | null>(null);
	let cvvInput = $state<HTMLInputElement | null>(null);
	let nameInput = $state<HTMLInputElement | null>(null);

	let messages = $derived(cardErrorText(validateCard(checkout.card, new Date())));
	let brand = $derived(detectBrand(checkout.card.number));

	const shown = (field: Field) => (touched[field] ? messages[field] : null);
	const leave = (field: Field) => () => (touched[field] = true);

	function setNumber(value: string) {
		const wasComplete = digitsOnly(checkout.card.number).length === CARD_LENGTH;
		checkout.card.number = formatCardNumber(value);
		// Auto-advance only on the keystroke that completes a valid number.
		if (!wasComplete && cardNumberError(checkout.card.number) === null) expiryInput?.focus();
	}

	function setExpiry(value: string) {
		const wasComplete = checkout.card.expiry.length === 5;
		checkout.card.expiry = formatExpiry(value);
		if (!wasComplete && checkout.card.expiry.length === 5) cvvInput?.focus();
	}

	function setCvv(value: string) {
		const wasComplete = checkout.card.cvv.length === 3;
		checkout.card.cvv = digitsOnly(value).slice(0, 3);
		if (!wasComplete && checkout.card.cvv.length === 3) nameInput?.focus();
	}
</script>

<div class="card-form">
	<div class="number">
		<TextField
			id="card-number"
			label="Card number"
			inputmode="numeric"
			autocomplete="cc-number"
			placeholder="1234 5678 9012 3456"
			maxlength={19}
			bind:value={() => checkout.card.number, setNumber}
			error={shown('number')}
			onblur={leave('number')}
		/>
		<span class={['brand', { visible: brand }]} aria-hidden="true">
			{brand ? BRAND_NAMES[brand] : ''}
		</span>
		<span class="visually-hidden" aria-live="polite">
			{brand ? `${BRAND_NAMES[brand]} card` : ''}
		</span>
	</div>

	<div class="pair">
		<TextField
			id="card-expiry"
			label="Expiry (MM/YY)"
			inputmode="numeric"
			autocomplete="cc-exp"
			placeholder="08/29"
			maxlength={5}
			bind:value={() => checkout.card.expiry, setExpiry}
			bind:input={expiryInput}
			error={shown('expiry')}
			onblur={leave('expiry')}
		/>
		<TextField
			id="card-cvv"
			label="CVV"
			type="password"
			inputmode="numeric"
			autocomplete="cc-csc"
			placeholder="•••"
			maxlength={3}
			bind:value={() => checkout.card.cvv, setCvv}
			bind:input={cvvInput}
			error={shown('cvv')}
			onblur={leave('cvv')}
		/>
	</div>

	<TextField
		id="card-name"
		label="Name on card"
		autocomplete="cc-name"
		autocapitalize="words"
		bind:value={checkout.card.name}
		bind:input={nameInput}
		error={shown('name')}
		onblur={leave('name')}
	/>
</div>

<style>
	.card-form {
		display: grid;
		gap: var(--space-4);
	}

	.number {
		position: relative;
	}

	/* Leaves room for the brand tag inside the field. */
	.number :global(input) {
		padding-right: 112px;
	}

	.brand {
		position: absolute;
		top: 30px;
		right: var(--space-2);
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius-input);
		background: var(--cream);
		color: var(--night);
		font-size: var(--text-xs);
		font-weight: 800;
		letter-spacing: 0.04em;
		opacity: 0;
		transform: scale(0.8);
		transition:
			opacity var(--dur-fast) var(--ease-out),
			transform var(--dur-fast) var(--ease-out);
	}

	.brand.visible {
		opacity: 1;
		transform: none;
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-3);
	}
</style>
