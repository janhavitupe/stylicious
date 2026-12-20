<script lang="ts">
	import { Heart, Trash2 } from '@lucide/svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import ProductImage from '#lib/components/ui/ProductImage.svelte';
	import QtyStepper from '#lib/components/ui/QtyStepper.svelte';
	import type { BagLine } from '#lib/domain/types.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import VariantPopover from './VariantPopover.svelte';

	interface Props {
		line: BagLine;
		onremove: (line: BagLine) => void;
		onsave: (line: BagLine) => void;
	}

	let { line, onremove, onsave }: Props = $props();
</script>

<article class="item" aria-label={line.product.name}>
	<div class="thumb">
		<ProductImage product={line.product} colourHex={line.colour.hex} />
	</div>

	<div class="info">
		<p class="brand">{line.product.brand}</p>
		<h2 class="name">{line.product.name}</h2>
		<VariantPopover {line} />
		<Price price={line.price} mrp={line.mrp} size="sm" />
	</div>

	<div class="controls">
		<QtyStepper
			value={line.qty}
			max={line.maxQty}
			label={`Quantity of ${line.product.name}`}
			onchange={(value: number) => cart.setQty(line.lineId, value)}
		/>
		<div class="links">
			<button type="button" class="link" onclick={() => onsave(line)}>
				<Heart size={16} aria-hidden="true" /> Save for later
			</button>
			<button type="button" class="link" onclick={() => onremove(line)}>
				<Trash2 size={16} aria-hidden="true" /> Remove
			</button>
		</div>
	</div>
</article>

<style>
	.item {
		display: grid;
		grid-template-columns: 96px 1fr;
		gap: var(--space-3) var(--space-4);
		padding: var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	.info {
		display: grid;
		gap: var(--space-2);
		align-content: start;
		justify-items: start;
	}

	.brand {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	.name {
		font-size: var(--text-md);
		font-weight: 600;
		line-height: 1.3;
	}

	.controls {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.links {
		display: flex;
		gap: var(--space-1);
	}

	.link {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--tap-target);
		padding: 0 var(--space-2);
		border: 0;
		border-radius: var(--radius-input);
		background: transparent;
		color: var(--cream-muted);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
	}

	.link:hover {
		color: var(--cream);
		background: var(--surface-raised);
	}

	@media (min-width: 600px) {
		.item {
			grid-template-columns: 120px 1fr auto;
		}
		.controls {
			grid-column: auto;
			flex-direction: column;
			align-items: end;
			justify-content: space-between;
		}
	}
</style>
