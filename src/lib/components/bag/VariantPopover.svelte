<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import { Popover, RadioGroup } from 'bits-ui';
	import type { BagLine } from '#lib/domain/types.ts';
	import { cart } from '#lib/state/cart.svelte.ts';

	/*
	 * The "M · Sage ▾" chip on a bag row. Changing size or colour goes through
	 * cart.changeVariant, which merges into an identical line if there is one.
	 */
	let { line }: { line: BagLine } = $props();

	let open = $state(false);
	let hasChoice = $derived(line.product.sizes.length > 1 || line.product.colours.length > 1);
	let sizeLabel = $derived(line.size === 'ONE' ? 'One size' : line.size);

	function pickColour(colourId: string) {
		cart.changeVariant(line.lineId, colourId, line.size);
	}

	function pickSize(value: string) {
		const match = line.product.sizes.find((s) => s.size === value);
		if (match) cart.changeVariant(line.lineId, line.colourId, match.size);
	}
</script>

{#if hasChoice}
	<Popover.Root bind:open>
		<Popover.Trigger
			class="variant-chip"
			aria-label={`Change size or colour, now ${sizeLabel}, ${line.colour.name}`}
		>
			{sizeLabel} · {line.colour.name}
			<ChevronDown size={16} aria-hidden="true" />
		</Popover.Trigger>
		<Popover.Portal>
			<Popover.Content class="variant-popover" sideOffset={8} align="start">
				{#if line.product.colours.length > 1}
					<p class="pop-label" id={`colour-${line.lineId}`}>Colour</p>
					<RadioGroup.Root
						class="pop-options"
						orientation="horizontal"
						aria-labelledby={`colour-${line.lineId}`}
						value={line.colourId}
						onValueChange={pickColour}
					>
						{#each line.product.colours as c (c.id)}
							<RadioGroup.Item value={c.id} class="pop-option">{c.name}</RadioGroup.Item>
						{/each}
					</RadioGroup.Root>
				{/if}
				{#if line.product.sizes.length > 1}
					<p class="pop-label" id={`size-${line.lineId}`}>Size</p>
					<RadioGroup.Root
						class="pop-options"
						orientation="horizontal"
						aria-labelledby={`size-${line.lineId}`}
						value={line.size}
						onValueChange={pickSize}
					>
						{#each line.product.sizes as s (s.size)}
							<RadioGroup.Item
								value={s.size}
								class="pop-option"
								disabled={s.stock === 0}
								aria-label={s.stock === 0 ? `${s.size}, out of stock` : s.size}
							>
								{s.size}
							</RadioGroup.Item>
						{/each}
					</RadioGroup.Root>
				{/if}
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
{:else}
	<span class="variant-chip static">{sizeLabel} · {line.colour.name}</span>
{/if}

<style>
	:global(.variant-chip) {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: 36px;
		padding: 0 var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface-raised);
		color: var(--cream);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
	}

	.static {
		cursor: default;
	}

	:global(.variant-popover) {
		z-index: 70;
		display: grid;
		gap: var(--space-2);
		width: min(300px, calc(100vw - 32px));
		padding: var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface-raised);
		box-shadow: var(--shadow-lifted);
	}

	.pop-label {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	:global(.variant-popover .pop-options) {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
	}

	:global(.variant-popover .pop-option) {
		min-width: var(--tap-target);
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
		font-weight: 700;
		cursor: pointer;
	}

	:global(.variant-popover .pop-option[data-state='checked']) {
		background: var(--cream);
		color: var(--night);
		border-color: var(--cream);
	}

	:global(.variant-popover .pop-option[data-disabled]) {
		color: var(--cream-muted);
		text-decoration: line-through;
		text-decoration-thickness: 2px;
		cursor: not-allowed;
	}
</style>
