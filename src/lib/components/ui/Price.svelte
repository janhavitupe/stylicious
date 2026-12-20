<script lang="ts">
	import { discountPercent } from '#lib/domain/pricing.ts';
	import type { Rupees } from '#lib/domain/types.ts';
	import { formatINR } from '#lib/utils/format.ts';

	/*
	 * Price block: selling price, MRP struck through, discount %.
	 * It only formats numbers it is given; it never works out totals itself.
	 */
	interface Props {
		price: Rupees;
		mrp?: Rupees;
		size?: 'sm' | 'md' | 'lg';
	}

	let { price, mrp, size = 'md' }: Props = $props();

	let percent = $derived(mrp ? discountPercent(mrp, price) : 0);
</script>

<p class="price {size}">
	<span class="now">{formatINR(price)}</span>
	{#if mrp && percent > 0}
		<!-- Screen readers do not announce strikethrough, so say what the number is. -->
		<s class="mrp"><span class="visually-hidden">MRP </span>{formatINR(mrp)}</s>
		<span class="off">{percent}% off</span>
	{/if}
</p>

<style>
	.price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--space-2);
		font-variant-numeric: tabular-nums;
	}

	.now {
		font-weight: 800;
		color: var(--cream);
	}

	.mrp {
		color: var(--cream-muted);
	}

	.off {
		font-weight: 700;
		color: var(--coral-ink);
	}

	.sm {
		font-size: var(--text-sm);
	}
	.md {
		font-size: var(--text-md);
	}
	.lg .now {
		font-size: var(--text-xl);
	}
	.lg .mrp,
	.lg .off {
		font-size: var(--text-md);
	}
</style>
