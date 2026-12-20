<script lang="ts">
	import type { Product } from '#lib/domain/types.ts';
	import ProductCard from './ProductCard.svelte';

	interface Props {
		products: Product[];
		onselect: (product: Product, from?: HTMLElement) => void;
	}

	let { products, onselect }: Props = $props();
</script>

<section class="shelf" aria-labelledby="bestsellers-title">
	<h2 id="bestsellers-title" class="title">Bestsellers</h2>
	<!-- A plain scrolling list: native scroll and scroll-snap, no carousel script. -->
	<ul class="row">
		{#each products as product (product.id)}
			<li><ProductCard {product} {onselect} variant="tall" loading="eager" /></li>
		{/each}
	</ul>
</section>

<style>
	.title {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
		margin-bottom: var(--space-4);
	}

	.row {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 62%;
		gap: var(--gutter);
		margin: 0;
		/* Room for the hover lift and focus ring, which overflow would otherwise clip. */
		padding: var(--space-3) var(--space-1) var(--space-4);
		list-style: none;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: contain;
	}

	.row > li {
		scroll-snap-align: start;
	}

	@media (min-width: 600px) {
		.row {
			grid-auto-columns: 36%;
		}
	}

	@media (min-width: 1024px) {
		.row {
			grid-auto-columns: calc((100% - 3 * var(--gutter)) / 4);
		}
	}
</style>
