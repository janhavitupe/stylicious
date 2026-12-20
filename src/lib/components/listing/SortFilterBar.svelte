<script lang="ts">
	import { Heart, Search, SlidersHorizontal } from '@lucide/svelte';
	import Chip from '#lib/components/ui/Chip.svelte';
	import {
		BODY_TYPE_LABELS,
		CATEGORY_LABELS,
		hasActiveFilters,
		PRICE_BANDS,
		SORT_LABELS,
		type ListingFilters,
		type PriceBand,
		type SortKey
	} from '#lib/domain/listing.ts';
	import type { BodyType, Category } from '#lib/domain/types.ts';

	interface Props {
		filters: ListingFilters;
		sort: SortKey;
		resultCount: number;
		/** How many pieces are on the wishlist, for the "Saved" chip. */
		savedCount: number;
		onclear: () => void;
	}

	let {
		filters = $bindable(),
		sort = $bindable(),
		resultCount,
		savedCount,
		onclear
	}: Props = $props();

	// On phones the chip groups fold away behind a "Filters" button; on desktop
	// they are always shown (see the media query), so this only matters below 1024px.
	let panelOpen = $state(false);

	// Object.keys loses the key types, so these lists are typed once here.
	const categories = Object.keys(CATEGORY_LABELS) as Category[];
	const bodyTypes = Object.keys(BODY_TYPE_LABELS) as BodyType[];
	const priceBands = Object.keys(PRICE_BANDS) as PriceBand[];
	const sortKeys = Object.keys(SORT_LABELS) as SortKey[];

	let activeCount = $derived(
		filters.categories.length + (filters.bodyType ? 1 : 0) + (filters.priceBand ? 1 : 0)
	);

	function toggleCategory(category: Category) {
		filters.categories = filters.categories.includes(category)
			? filters.categories.filter((c) => c !== category)
			: [...filters.categories, category];
	}

	// Body type and price are single-choice: tapping the active chip turns it off.
	function toggleBodyType(bodyType: BodyType) {
		filters.bodyType = filters.bodyType === bodyType ? null : bodyType;
	}

	function togglePriceBand(band: PriceBand) {
		filters.priceBand = filters.priceBand === band ? null : band;
	}
</script>

<nav class="bar" aria-label="Sort and filter products">
	<div class="top">
		<div class="field search">
			<label for="product-search">Search</label>
			<div class="input-wrap">
				<Search size={18} aria-hidden="true" />
				<input
					id="product-search"
					type="search"
					placeholder="Dresses, denim, Mehr…"
					bind:value={filters.query}
					autocomplete="off"
				/>
			</div>
		</div>

		<div class="field sort">
			<label for="product-sort">Sort</label>
			<select id="product-sort" bind:value={sort}>
				{#each sortKeys as key (key)}
					<option value={key}>{SORT_LABELS[key]}</option>
				{/each}
			</select>
		</div>

		<button
			type="button"
			class="toggle"
			aria-expanded={panelOpen}
			aria-controls="filter-panel"
			onclick={() => (panelOpen = !panelOpen)}
		>
			<SlidersHorizontal size={18} aria-hidden="true" />
			Filters{activeCount > 0 ? ` (${activeCount})` : ''}
		</button>
	</div>

	<div id="filter-panel" class={['panel', { open: panelOpen }]}>
		<div class="group" role="group" aria-labelledby="filter-category">
			<span id="filter-category" class="group-label">Category</span>
			<div class="chips">
				{#each categories as category (category)}
					<Chip
						selected={filters.categories.includes(category)}
						onclick={() => toggleCategory(category)}
					>
						{CATEGORY_LABELS[category]}
					</Chip>
				{/each}
			</div>
		</div>

		<div class="group" role="group" aria-labelledby="filter-body">
			<span id="filter-body" class="group-label">Flatters my shape</span>
			<div class="chips">
				{#each bodyTypes as bodyType (bodyType)}
					<Chip selected={filters.bodyType === bodyType} onclick={() => toggleBodyType(bodyType)}>
						{BODY_TYPE_LABELS[bodyType]}
					</Chip>
				{/each}
			</div>
		</div>

		<div class="group" role="group" aria-labelledby="filter-price">
			<span id="filter-price" class="group-label">Price</span>
			<div class="chips">
				{#each priceBands as band (band)}
					<Chip selected={filters.priceBand === band} onclick={() => togglePriceBand(band)}>
						{PRICE_BANDS[band].label}
					</Chip>
				{/each}
			</div>
		</div>
	</div>

	<div class="status">
		<!-- Announced when filters change, so screen-reader users hear the effect. -->
		<p aria-live="polite">{resultCount} {resultCount === 1 ? 'piece' : 'pieces'}</p>
		{#if savedCount > 0 || filters.saved}
			<Chip selected={filters.saved} onclick={() => (filters.saved = !filters.saved)}>
				<Heart size={16} aria-hidden="true" fill={filters.saved ? 'currentColor' : 'none'} />
				Saved ({savedCount})
			</Chip>
		{/if}
		{#if hasActiveFilters(filters)}
			<button type="button" class="clear" onclick={onclear}>Clear filters</button>
		{/if}
	</div>
</nav>

<style>
	/* Not sticky on purpose: with three chip groups the bar is ~300px tall on
	   desktop and taller on phones, and pinning it would hide much of the grid. */
	.bar {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	.top {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: var(--space-3);
		align-items: end;
	}

	.search {
		grid-column: 1 / -1;
	}

	.field {
		display: grid;
		gap: var(--space-1);
	}

	label,
	.group-label {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	.input-wrap {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--surface);
		color: var(--cream-muted);
	}

	.input-wrap:focus-within {
		border-color: var(--cream-muted);
	}

	input {
		flex: 1;
		min-width: 0;
		height: 42px;
		border: 0;
		background: transparent;
		outline: none;
		color: var(--cream);
	}

	select {
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--surface);
		cursor: pointer;
	}

	.toggle {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--tap-target);
		padding: 0 var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
		font-weight: 700;
		cursor: pointer;
	}

	.panel {
		display: none;
		gap: var(--space-3);
	}

	.panel.open {
		display: grid;
	}

	.group {
		display: grid;
		gap: var(--space-2);
	}

	/* Chips scroll sideways on narrow screens instead of wrapping into a wall. */
	.chips {
		display: flex;
		gap: var(--space-2);
		overflow-x: auto;
		padding-bottom: var(--space-1);
	}

	.chips :global(.chip) {
		flex-shrink: 0;
	}

	.status {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-sm);
		color: var(--cream-muted);
	}

	.status p {
		margin-right: auto;
	}

	.clear {
		min-height: var(--tap-target);
		padding: 0 var(--space-2);
		border: 0;
		background: transparent;
		color: var(--coral-ink);
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	@media (min-width: 1024px) {
		.top {
			grid-template-columns: 1fr 240px;
		}
		.search {
			grid-column: auto;
		}
		.toggle {
			display: none;
		}
		.panel,
		.panel.open {
			display: flex;
			flex-wrap: wrap;
			gap: var(--space-5);
		}
		.chips {
			flex-wrap: wrap;
			overflow: visible;
		}
	}
</style>
