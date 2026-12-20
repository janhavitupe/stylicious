<script lang="ts">
	import PriceBreakdown from '#lib/components/bag/PriceBreakdown.svelte';
	import ProductImage from '#lib/components/ui/ProductImage.svelte';
	import type { BagLine, PriceBreakdown as Breakdown } from '#lib/domain/types.ts';
	import { formatINR } from '#lib/utils/format.ts';

	/* What is being paid for: thumbnails, the coupon and the same price table as the bag. */
	interface Props {
		lines: BagLine[];
		breakdown: Breakdown;
		couponCode: string | null;
		count: number;
	}

	let { lines, breakdown, couponCode, count }: Props = $props();
</script>

<div class="summary">
	<p class="label">{count} {count === 1 ? 'item' : 'items'}</p>
	<ul class="items">
		{#each lines as line (line.lineId)}
			<li>
				<span class="thumb"><ProductImage product={line.product} /></span>
				<span class="info">
					<span class="name">{line.product.name}</span>
					<span class="meta">
						{line.size === 'ONE' ? 'One size' : line.size} · {line.colour.name} · Qty {line.qty}
					</span>
				</span>
				<span class="price">{formatINR(line.price)}{line.qty > 1 ? ' each' : ''}</span>
			</li>
		{/each}
	</ul>

	{#if couponCode}
		<p class="coupon">Coupon <strong>{couponCode}</strong> applied</p>
	{/if}

	<PriceBreakdown {breakdown} />
</div>

<style>
	.summary {
		display: grid;
		gap: var(--space-4);
	}

	.label {
		color: var(--cream-muted);
		font-size: var(--text-sm);
	}

	.items {
		display: grid;
		gap: var(--space-3);
		max-height: 260px;
		margin: 0;
		padding: 0;
		overflow-y: auto;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 48px 1fr auto;
		align-items: center;
		gap: var(--space-3);
	}

	.thumb {
		overflow: hidden;
		border-radius: var(--radius-input);
	}

	.info {
		display: grid;
		min-width: 0;
	}

	.name {
		overflow: hidden;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.meta {
		color: var(--cream-muted);
		font-size: var(--text-xs);
	}

	.price {
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
	}

	.coupon {
		padding: var(--space-2) var(--space-3);
		border: 1px dashed var(--cream-muted);
		border-radius: var(--radius-input);
		font-size: var(--text-sm);
	}
</style>
