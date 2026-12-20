<script lang="ts">
	import { onMount } from 'svelte';
	import AdGutters from '#lib/components/listing/AdGutters.svelte';
	import BestsellerShelf from '#lib/components/listing/BestsellerShelf.svelte';
	import EmptyResults from '#lib/components/listing/EmptyResults.svelte';
	import ProductGrid from '#lib/components/listing/ProductGrid.svelte';
	import SkeletonCard from '#lib/components/listing/SkeletonCard.svelte';
	import SortFilterBar from '#lib/components/listing/SortFilterBar.svelte';
	import VariantSheet from '#lib/components/listing/VariantSheet.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { fetchProducts } from '#lib/data/mockApi.ts';
	import {
		filterProducts,
		NO_FILTERS,
		sortProducts,
		type ListingFilters,
		type SortKey
	} from '#lib/domain/listing.ts';
	import type { Product } from '#lib/domain/types.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { ui } from '#lib/state/ui.svelte.ts';
	import { openWithPhotoTransition } from '#lib/utils/view-transition.ts';

	// Screen 01: Product listing.

	let products = $state<Product[] | null>(null); // null while loading
	let loadError = $state(false);

	// A fresh copy, so clearing filters never shares arrays with NO_FILTERS.
	let filters = $state<ListingFilters>({ ...NO_FILTERS, categories: [] });
	let sort = $state<SortKey>('featured');

	let selected = $state<Product | null>(null);
	let sheetOpen = $state(false);

	let visible = $derived(
		products ? sortProducts(filterProducts(products, filters, cart.wishlist), sort) : []
	);
	let bestsellers = $derived(products ? products.filter((p) => p.bestseller) : []);

	// Visiting /?fail makes the FIRST load fail, to show the error state.
	// Retrying then works, like a real flaky connection would.
	let failNextLoad = false;

	async function load() {
		products = null;
		loadError = false;
		try {
			products = await fetchProducts({ fail: failNextLoad });
		} catch {
			loadError = true;
		} finally {
			failNextLoad = false;
		}
	}

	onMount(() => {
		// Read from window.location, not page.url: query strings are not
		// available on prerendered pages.
		failNextLoad = new URLSearchParams(window.location.search).has('fail');
		void load();
	});

	function clearFilters() {
		filters = { ...NO_FILTERS, categories: [] };
	}

	function openVariants(product: Product, from?: HTMLElement) {
		openWithPhotoTransition(from, () => {
			selected = product;
			sheetOpen = true;
		});
	}

	// The header heart asks for the saved pieces: switch the filter on and
	// bring the collection into view (once it has loaded).
	$effect(() => {
		if (!ui.showSaved || products === null) return;
		ui.showSaved = false;
		filters = { ...NO_FILTERS, categories: [], saved: true };
		requestAnimationFrame(() =>
			document.getElementById('collection-title')?.scrollIntoView({ block: 'start' })
		);
	});
</script>

<AdGutters />

<section class="hero">
	<h1>Stylicious<span class="dot" aria-hidden="true">.</span></h1>
	<p class="tagline">Fits that talk back.</p>
</section>

{#if loadError}
	<div class="error" role="alert">
		<p>We couldn’t load the collection. Try again.</p>
		<Button variant="secondary" onclick={load}>Try again</Button>
	</div>
{:else if products === null}
	<!-- Loading: skeletons in the same grid as the real cards. -->
	<p class="visually-hidden" role="status">Loading the collection…</p>
	<div class="skeleton-grid" aria-hidden="true">
		{#each { length: 8 }, i (i)}
			<SkeletonCard />
		{/each}
	</div>
{:else}
	<BestsellerShelf products={bestsellers} onselect={openVariants} />

	<section class="collection" aria-labelledby="collection-title">
		<h2 id="collection-title" class="title">The collection</h2>
		<SortFilterBar
			bind:filters
			bind:sort
			resultCount={visible.length}
			savedCount={cart.wishlist.length}
			onclear={clearFilters}
		/>

		{#if visible.length === 0}
			<EmptyResults onclear={clearFilters} />
		{:else}
			<ProductGrid products={visible} onselect={openVariants} />
		{/if}
	</section>
{/if}

{#if selected}
	{#key selected.id}
		<VariantSheet product={selected} bind:open={sheetOpen} />
	{/key}
{/if}

<style>
	.hero {
		padding: var(--space-5) 0 var(--space-6);
	}

	h1 {
		font-family: var(--font-display);
		font-style: italic;
		font-weight: 600;
		font-size: var(--text-2xl);
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.dot {
		color: var(--coral);
	}

	.tagline {
		display: inline-block;
		margin-top: var(--space-4);
		padding: var(--space-2) var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--surface);
		color: var(--cream-muted);
	}

	.collection {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-6);
	}

	.title {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
	}

	.skeleton-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--gutter);
	}

	.error {
		display: grid;
		justify-items: center;
		gap: var(--space-4);
		padding: var(--space-7) var(--space-4);
		text-align: center;
	}

	@media (min-width: 600px) {
		h1 {
			font-size: var(--text-3xl);
		}
		.skeleton-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 1024px) {
		.skeleton-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
