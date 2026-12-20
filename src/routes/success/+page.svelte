<script lang="ts">
	import { Printer, RotateCcw, Share2 } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CheckMark from '#lib/components/success/CheckMark.svelte';
	import DogBank from '#lib/components/success/DogBank.svelte';
	import Receipt from '#lib/components/success/Receipt.svelte';
	import ReceiptItems from '#lib/components/success/ReceiptItems.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { orders } from '#lib/state/order.svelte.ts';
	import { formatDeliveryDate, formatINR } from '#lib/utils/format.ts';

	/*
	 * Screen 05: Success. The dog bank takes the payment, then the receipt.
	 * Everything comes from the saved order snapshot, so a refresh shows the
	 * same receipt. With no saved order there is nothing to show: back to the
	 * listing.
	 */

	let replays = $state(0);
	let canShare = $state(false);

	let order = $derived(orders.last);

	onMount(() => {
		orders.load();
		if (!orders.last) void goto(resolve('/'), { replaceState: true });
		canShare = typeof navigator.share === 'function';
	});

	/** Clears the bag and coupon (the wishlist stays) and starts again. */
	function continueShopping() {
		cart.clear();
		void goto(resolve('/'));
	}

	async function share() {
		if (!order) return;
		try {
			await navigator.share({
				title: `Stylicious order ${order.id}`,
				text: `My Stylicious order ${order.id} (${formatINR(order.breakdown.amountPayable)}) arrives by ${formatDeliveryDate(new Date(order.deliveryBy))}.`
			});
		} catch (error) {
			// Closing the share sheet is not an error worth mentioning.
			if (error instanceof DOMException && error.name === 'AbortError') return;
			toast('Couldn’t share the receipt. Try Download receipt instead.');
		}
	}
</script>

{#if !order}
	<p class="visually-hidden" role="status">Loading your order…</p>
{:else}
	<section class="hero" aria-labelledby="success-title">
		<div class="no-print">
			{#key replays}
				<DogBank />
			{/key}
		</div>
		<h1 id="success-title" class="message">
			<CheckMark /> We received your payment, thanks!
		</h1>
		<p class="sub">
			Order <strong>{order.id}</strong> is confirmed and arrives by
			<span class="nowrap">{formatDeliveryDate(new Date(order.deliveryBy))}</span>.
		</p>
		<button type="button" class="replay no-print" onclick={() => replays++}>
			<RotateCcw size={16} aria-hidden="true" /> Replay
		</button>
	</section>

	<div class="layout">
		<section class="card" aria-labelledby="receipt-title">
			<h2 id="receipt-title" class="card-title">Receipt</h2>
			<Receipt {order} />
		</section>
		<section class="card" aria-labelledby="items-title">
			<h2 id="items-title" class="card-title">
				{order.lines.length}
				{order.lines.length === 1 ? 'item' : 'items'}
			</h2>
			<ReceiptItems {order} />
		</section>
	</div>

	<div class="actions no-print">
		<Button size="lg" onclick={continueShopping}>Continue shopping</Button>
		<Button variant="secondary" size="lg" onclick={() => window.print()}>
			<Printer size={18} aria-hidden="true" /> Download receipt
		</Button>
		{#if canShare}
			<Button variant="secondary" size="lg" onclick={share}>
				<Share2 size={18} aria-hidden="true" /> Share
			</Button>
		{/if}
	</div>
{/if}

<style>
	.hero {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		margin-bottom: var(--space-6);
		text-align: center;
	}

	/* The words arrive as the dog bank finishes (2.0 s). */
	.message {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
		line-height: 1.2;
		animation: fade-up var(--dur-slow) var(--ease-out) 2s both;
	}

	.sub {
		max-width: 44ch;
		color: var(--cream-muted);
		animation: fade-up var(--dur-slow) var(--ease-out) 2.15s both;
	}

	.nowrap {
		white-space: nowrap;
	}

	.sub strong {
		color: var(--cream);
	}

	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	.replay {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 0;
		background: none;
		color: var(--cream-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.replay:hover {
		color: var(--cream);
	}

	.layout {
		display: grid;
		gap: var(--space-5);
	}

	.card {
		padding: var(--space-5);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	.card-title {
		margin-bottom: var(--space-3);
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
		margin-top: var(--space-6);
		padding-bottom: var(--space-6);
	}

	@media (max-width: 599px) {
		.actions {
			display: grid;
		}
	}

	@media (min-width: 1024px) {
		.layout {
			grid-template-columns: 1fr 1fr;
			align-items: start;
		}
	}
</style>
