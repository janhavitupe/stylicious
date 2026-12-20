<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import AddressSection from '#lib/components/checkout/AddressSection.svelte';
	import Bill from '#lib/components/checkout/Bill.svelte';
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
	 * Screen 04: Checkout and payment, printed on a ₹500 note (Janhavi's
	 * mockup). Everything (the order, the totals, the address, the payment
	 * method and Pay) sits on the note, which scrolls inside a fixed window
	 * while its paper repeats. Totals come from the cart, exactly as on the bag.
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
	<h1 class="visually-hidden">Checkout</h1>

	<Bill>
		<section class="block" aria-labelledby="summary-title">
			<h2 id="summary-title" class="visually-hidden">Your order</h2>
			<OrderSummary
				lines={cart.lines}
				breakdown={cart.breakdown}
				couponCode={cart.appliedCoupon?.code ?? null}
				count={cart.count}
			/>
		</section>

		<div class="flourish" aria-hidden="true"></div>
		<AddressSection />

		<div class="flourish" aria-hidden="true"></div>
		<form id="pay-form" novalidate onsubmit={pay}>
			<PaymentMethods amountPayable={amount} />
		</form>

		<div class="desktop-only">
			<PayButton id="pay-desktop" {amount} {hint} processing={status !== 'idle'} />
		</div>
	</Bill>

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
	/* An engraved divider between the printed sections. */
	.flourish {
		height: 14px;
		background:
			radial-gradient(circle, #2e4a33 3px, transparent 3.5px) center / 14px 14px no-repeat,
			linear-gradient(#2e4a33, #2e4a33) center / 100% 1px no-repeat;
		opacity: 0.7;
	}

	/* Phones pay from the pinned bar; the note's own Pay button is for wider screens. */
	.desktop-only {
		display: none;
	}

	@media (min-width: 1024px) {
		.desktop-only {
			display: block;
		}
	}
</style>
