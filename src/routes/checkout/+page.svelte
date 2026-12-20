<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import AddressSection from '#lib/components/checkout/AddressSection.svelte';
	import MobilePayBar from '#lib/components/checkout/MobilePayBar.svelte';
	import OrderSummary from '#lib/components/checkout/OrderSummary.svelte';
	import PayButton from '#lib/components/checkout/PayButton.svelte';
	import PaymentMethods from '#lib/components/checkout/PaymentMethods.svelte';
	import ProcessingOverlay from '#lib/components/checkout/ProcessingOverlay.svelte';
	import { buildOrder } from '#lib/domain/order.ts';
	import { isCodAvailable, shouldMockFail } from '#lib/domain/payment-rules.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { checkout } from '#lib/state/checkout.svelte.ts';
	import { orders } from '#lib/state/order.svelte.ts';
	import { payHint, paymentLabel } from '#lib/utils/checkout-copy.ts';

	/*
	 * Screen 04: Checkout and payment. Calm and quiet: where to deliver, how to
	 * pay, and the amount always in view. Totals come from the cart, exactly as
	 * on the bag.
	 */

	/** How long the mocked payment "takes". */
	const PROCESSING_MS = 2000;

	let status = $state<'idle' | 'processing' | 'failed'>('idle');

	let amount = $derived(cart.breakdown.amountPayable);
	let hint = $derived(
		payHint(checkout.selection, checkout.selectedAddress !== undefined, amount, new Date())
	);

	onMount(() => checkout.load());

	$effect(() => {
		if (checkout.ready) checkout.save();
	});

	// Nothing to pay for: back to the (empty) bag.
	$effect(() => {
		if (cart.ready && cart.lines.length === 0) void goto(resolve('/bag'), { replaceState: true });
	});

	// The remembered method may be COD while this order is too big for it.
	$effect(() => {
		if (checkout.method === 'cod' && !isCodAvailable(amount)) checkout.method = 'upi';
	});

	async function pay(event?: SubmitEvent) {
		event?.preventDefault();
		const address = checkout.selectedAddress;
		// One payment at a time: extra taps and Enter presses are ignored.
		if (status !== 'idle' || hint !== null || !address) return;

		status = 'processing';
		const selection = checkout.selection;
		await new Promise((done) => setTimeout(done, PROCESSING_MS));

		if (shouldMockFail(selection)) {
			status = 'failed';
			return;
		}

		orders.place(
			buildOrder({
				lines: cart.lines,
				breakdown: cart.breakdown,
				couponCode: cart.appliedCoupon?.code ?? null,
				paymentLabel: paymentLabel(selection),
				address,
				now: new Date()
			})
		);
		checkout.completePayment();
		await goto(resolve('/success'));
	}

	/** After a failure: back to the form, with everything still filled in. */
	let focusAfterFailure: 'field' | 'methods' = 'field';

	function retry() {
		focusAfterFailure = 'field';
		status = 'idle';
	}

	function useAnotherMethod() {
		focusAfterFailure = 'methods';
		status = 'idle';
	}

	/** Try again lands on the open method's first field; Use another method on the method list. */
	function focusForm() {
		const open = '.method[data-state="open"] .method-body';
		const target =
			focusAfterFailure === 'field'
				? (document.querySelector<HTMLElement>(`${open} input`) ??
					document.querySelector<HTMLElement>(`${open} button`))
				: document.querySelector<HTMLElement>('.method-trigger');
		target?.focus();
	}
</script>

{#if !cart.ready || cart.lines.length === 0}
	<p class="visually-hidden" role="status">Loading checkout…</p>
{:else}
	<h1 class="title">Checkout</h1>

	<div class="layout">
		<div class="steps">
			<AddressSection />
			<form id="pay-form" novalidate onsubmit={pay}>
				<PaymentMethods amountPayable={amount} />
			</form>
		</div>

		<aside class="panel" aria-labelledby="summary-title">
			<h2 id="summary-title" class="panel-title">Order summary</h2>
			<OrderSummary
				lines={cart.lines}
				breakdown={cart.breakdown}
				couponCode={cart.appliedCoupon?.code ?? null}
				count={cart.count}
			/>
			<PayButton id="pay-desktop" {amount} {hint} processing={status !== 'idle'} />
		</aside>
	</div>

	<MobilePayBar {amount} {hint}>
		{#snippet summary()}
			<OrderSummary
				lines={cart.lines}
				breakdown={cart.breakdown}
				couponCode={cart.appliedCoupon?.code ?? null}
				count={cart.count}
			/>
		{/snippet}
		{#snippet pay()}
			<PayButton
				id="pay-mobile"
				{amount}
				{hint}
				processing={status !== 'idle'}
				showHint={false}
				fullWidth={false}
			/>
		{/snippet}
	</MobilePayBar>

	<ProcessingOverlay {status} onretry={retry} onother={useAnotherMethod} onclosed={focusForm} />
{/if}

<style>
	.title {
		margin-bottom: var(--space-5);
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
	}

	.layout {
		display: grid;
		gap: var(--space-5);
		/* Room above the fixed mobile pay bar (and its hint line). */
		padding-bottom: 112px;
	}

	.steps {
		display: grid;
		gap: var(--space-5);
		align-content: start;
	}

	/* On phones the summary lives in the pay bar's sheet. */
	.panel {
		display: none;
	}

	@media (min-width: 1024px) {
		.layout {
			grid-template-columns: minmax(0, 62fr) minmax(0, 38fr);
			align-items: start;
			padding-bottom: 0;
		}

		.panel {
			position: sticky;
			top: calc(var(--header-height) + var(--space-5));
			display: grid;
			gap: var(--space-4);
			padding: var(--space-5);
			border: 1px solid var(--line);
			border-radius: var(--radius-card);
			background: var(--surface);
		}

		.panel-title {
			font-size: var(--text-xs);
			font-weight: 700;
			letter-spacing: 0.08em;
			text-transform: uppercase;
			color: var(--cream-muted);
		}
	}
</style>
