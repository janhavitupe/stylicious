<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { flip } from 'svelte/animate';
	import { fly } from 'svelte/transition';
	import { resolve } from '$app/paths';
	import BagItem from '#lib/components/bag/BagItem.svelte';
	import CouponRow from '#lib/components/bag/CouponRow.svelte';
	import EmptyBag from '#lib/components/bag/EmptyBag.svelte';
	import FreeDeliveryNudge from '#lib/components/bag/FreeDeliveryNudge.svelte';
	import PriceBreakdown from '#lib/components/bag/PriceBreakdown.svelte';
	import AnimatedPrice from '#lib/components/ui/AnimatedPrice.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import type { BagLine } from '#lib/domain/types.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { motionMs } from '#lib/utils/motion.ts';

	// Screen 02: Bag. Everything shown here is read from the cart state.

	const UNDO_MS = 5000;

	function remove(line: BagLine) {
		const removed = cart.remove(line.lineId);
		if (!removed) return;
		toast(`Removed ${line.product.name}`, {
			duration: UNDO_MS,
			action: { label: 'Undo', onClick: () => cart.restore(removed.item, removed.index) }
		});
	}

	function saveForLater(line: BagLine) {
		if (!cart.isWishlisted(line.productId)) cart.toggleWishlist(line.productId);
		cart.remove(line.lineId);
		toast(`Moved ${line.product.name} to your wishlist`);
	}
</script>

{#if !cart.ready}
	<!-- The saved bag loads right after the page appears; show nothing until then
	     rather than flashing the empty state. -->
	<p class="visually-hidden" role="status">Loading your bag…</p>
{:else if cart.lines.length === 0}
	<EmptyBag />
{:else}
	<h1 class="title">
		Your bag <span class="count">({cart.count} {cart.count === 1 ? 'item' : 'items'})</span>
	</h1>

	<div class="layout">
		<section class="items" aria-label="Items in your bag">
			<FreeDeliveryNudge gap={cart.breakdown.freeDeliveryGap} />
			<ul>
				{#each cart.lines as line (line.lineId)}
					<!-- fly out on remove; flip closes the gap the row leaves behind. -->
					<li
						animate:flip={{ duration: motionMs(250) }}
						out:fly={{ x: -40, duration: motionMs(250) }}
					>
						<BagItem {line} onremove={remove} onsave={saveForLater} />
					</li>
				{/each}
			</ul>
		</section>

		<aside class="summary" aria-labelledby="summary-title">
			<h2 id="summary-title" class="summary-title">Price details</h2>
			<CouponRow />
			<PriceBreakdown breakdown={cart.breakdown} />
			<div class="desktop-cta">
				<Button href={resolve('/checkout')} size="lg" fullWidth>Place order</Button>
			</div>
		</aside>
	</div>

	<!-- Phones: the total and the main action stay in reach while scrolling. -->
	<div class="mobile-bar">
		<p>
			<span class="bar-label">Total</span>
			<strong><AnimatedPrice value={cart.breakdown.amountPayable} /></strong>
		</p>
		<Button href={resolve('/checkout')}>Place order</Button>
	</div>
{/if}

<style>
	.title {
		margin-bottom: var(--space-5);
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
	}

	.count {
		font-family: var(--font-body);
		font-style: normal;
		font-size: var(--text-md);
		color: var(--cream-muted);
	}

	.layout {
		display: grid;
		gap: var(--space-5);
		/* Room above the fixed mobile bar so the last card is never hidden. */
		padding-bottom: 72px;
	}

	.items {
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	ul {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.summary {
		display: grid;
		gap: var(--space-4);
		align-content: start;
		padding: var(--space-5);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	.summary-title {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	.desktop-cta {
		display: none;
	}

	.mobile-bar {
		position: fixed;
		inset: auto 0 var(--footer-height) 0;
		z-index: 45;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-2) var(--gutter);
		border-top: 1px solid var(--line);
		background: var(--surface);
	}

	.mobile-bar p {
		display: grid;
		line-height: 1.2;
		font-size: var(--text-lg);
	}

	.bar-label {
		font-size: var(--text-xs);
		color: var(--cream-muted);
	}

	@media (min-width: 1024px) {
		.layout {
			grid-template-columns: 3fr 2fr;
			align-items: start;
			padding-bottom: 0;
		}

		/* The price card follows you down a long bag. */
		.summary {
			position: sticky;
			top: calc(var(--header-height) + var(--space-5));
		}

		.desktop-cta {
			display: block;
		}

		.mobile-bar {
			display: none;
		}
	}
</style>
