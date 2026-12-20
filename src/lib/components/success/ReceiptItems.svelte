<script lang="ts">
	import PriceBreakdown from '#lib/components/bag/PriceBreakdown.svelte';
	import type { Order } from '#lib/domain/order.ts';
	import { formatINR } from '#lib/utils/format.ts';

	/* What was bought, and the same price table as the bag and checkout. */
	let { order }: { order: Order } = $props();
</script>

<ul class="items">
	{#each order.lines as line (`${line.productId}-${line.colour}-${line.size}`)}
		<li>
			<img src={line.image} alt={line.imageAlt} width="48" height="60" loading="lazy" />
			<span class="info">
				<span class="name">{line.name}</span>
				<span class="meta">
					{line.brand} · {line.size === 'ONE' ? 'One size' : line.size} · {line.colour} · Qty {line.qty}
				</span>
			</span>
			<span class="price">{formatINR(line.price)}{line.qty > 1 ? ' each' : ''}</span>
		</li>
	{/each}
</ul>

{#if order.couponCode}
	<p class="coupon">Coupon <strong>{order.couponCode}</strong> applied</p>
{/if}

<PriceBreakdown breakdown={order.breakdown} />

<style>
	.items {
		display: grid;
		gap: var(--space-3);
		margin: 0 0 var(--space-4);
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 48px 1fr auto;
		align-items: center;
		gap: var(--space-3);
	}

	img {
		width: 48px;
		height: 60px;
		border-radius: var(--radius-input);
		object-fit: cover;
		background: var(--surface-raised);
	}

	.info {
		display: grid;
		min-width: 0;
	}

	.name {
		font-weight: 600;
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
		margin-bottom: var(--space-4);
		padding: var(--space-2) var(--space-3);
		border: 1px dashed var(--cream-muted);
		border-radius: var(--radius-input);
		font-size: var(--text-sm);
	}
</style>
