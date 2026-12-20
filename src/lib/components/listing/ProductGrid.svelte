<script lang="ts">
	import { flip } from 'svelte/animate';
	import type { Product } from '#lib/domain/types.ts';
	import { motionMs } from '#lib/utils/motion.ts';
	import ProductCard from './ProductCard.svelte';

	interface Props {
		products: Product[];
		onselect: (product: Product, from?: HTMLElement) => void;
	}

	let { products, onselect }: Props = $props();
</script>

<ul class="grid">
	{#each products as product, i (product.id)}
		<!-- animate:flip glides cards to their new spot when the sort changes. -->
		<li animate:flip={{ duration: motionMs(250) }}>
			<!-- The first row is visible straight away, so load it eagerly. -->
			<ProductCard {product} {onselect} loading={i < 4 ? 'eager' : 'lazy'} />
		</li>
	{/each}
</ul>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 600px) {
		.grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 1024px) {
		.grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
