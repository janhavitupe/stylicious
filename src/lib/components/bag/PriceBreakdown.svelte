<script lang="ts">
	import AnimatedPrice from '#lib/components/ui/AnimatedPrice.svelte';
	import type { PriceBreakdown } from '#lib/domain/types.ts';

	/*
	 * The price table shown on Bag, Checkout and Success. It only displays the
	 * breakdown it is given (always cart.breakdown or a saved order's copy), so
	 * the three screens cannot disagree.
	 */
	let { breakdown }: { breakdown: PriceBreakdown } = $props();
</script>

<dl class="breakdown">
	<div class="row">
		<dt>Total MRP</dt>
		<dd><AnimatedPrice value={breakdown.totalMRP} /></dd>
	</div>

	{#if breakdown.productDiscount > 0}
		<div class="row">
			<dt>Discount on MRP</dt>
			<dd class="saving"><AnimatedPrice value={breakdown.productDiscount} prefix="−" /></dd>
		</div>
	{/if}

	<div class="row">
		<dt>Coupon discount</dt>
		<dd>
			{#if breakdown.couponDiscount > 0}
				<span class="saving"><AnimatedPrice value={breakdown.couponDiscount} prefix="−" /></span>
			{:else}
				<span class="muted">None</span>
			{/if}
		</dd>
	</div>

	<div class="row">
		<dt>Delivery fee</dt>
		<dd>
			{#if breakdown.deliveryFee === 0}
				<span class="saving">FREE</span>
			{:else}
				<AnimatedPrice value={breakdown.deliveryFee} />
			{/if}
		</dd>
	</div>

	<div class="row total">
		<dt>Amount payable</dt>
		<dd data-testid="amount-payable"><AnimatedPrice value={breakdown.amountPayable} /></dd>
	</div>
</dl>

{#if breakdown.youSave > 0}
	<p class="savings-strip">
		You’re saving <strong><AnimatedPrice value={breakdown.youSave} /></strong> on this order
	</p>
{/if}

<style>
	.breakdown {
		display: grid;
		gap: var(--space-3);
		margin: 0;
	}

	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-4);
	}

	dt {
		color: var(--cream-muted);
	}

	dd {
		margin: 0;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.saving {
		color: var(--note-green);
		font-weight: 600;
	}

	.muted {
		color: var(--cream-muted);
	}

	.total {
		padding-top: var(--space-3);
		border-top: 1px solid var(--line);
		font-size: var(--text-lg);
		font-weight: 800;
	}

	.total dt {
		color: var(--cream);
	}

	.savings-strip {
		margin-top: var(--space-4);
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius-input);
		/* --note-green tint: green at 12% over the dark card. */
		background: rgb(124 196 155 / 12%);
		color: var(--note-green);
		font-size: var(--text-sm);
		text-align: center;
	}
</style>
