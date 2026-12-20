<script lang="ts">
	import { ChevronUp, X } from '@lucide/svelte';
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import { formatINR } from '#lib/utils/format.ts';

	/*
	 * Phones: the total and the Pay button stay pinned above the footer.
	 * "View details" opens the full order summary as a bottom sheet.
	 */
	interface Props {
		amount: number;
		hint: string | null;
		summary: Snippet;
		pay: Snippet;
	}

	let { amount, hint, summary, pay }: Props = $props();

	let open = $state(false);
</script>

<div class="bar">
	{#if hint}
		<!-- The Pay button already reads this hint out; this copy is for sighted users. -->
		<p class="hint" aria-hidden="true">{hint}</p>
	{/if}
	<div class="row">
		<Dialog.Root bind:open>
			<Dialog.Trigger
				class="bar-total"
				aria-label={`Total ${formatINR(amount)}. View order details`}
			>
				<span class="amount">{formatINR(amount)}</span>
				<span class="view">View details <ChevronUp size={16} aria-hidden="true" /></span>
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Overlay class="sheet-overlay" />
				<Dialog.Content class="sheet">
					<div class="sheet-head">
						<Dialog.Title class="sheet-title">Order summary</Dialog.Title>
						<Dialog.Close class="sheet-close" aria-label="Close">
							<X size={22} aria-hidden="true" />
						</Dialog.Close>
					</div>
					{@render summary()}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
		{@render pay()}
	</div>
</div>

<style>
	.bar {
		position: fixed;
		inset: auto 0 var(--footer-height) 0;
		z-index: 45;
		display: grid;
		gap: var(--space-1);
		padding: var(--space-2) var(--gutter);
		border-top: 1px solid var(--line);
		background: var(--surface);
	}

	.hint {
		color: var(--cream-muted);
		font-size: var(--text-xs);
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
	}

	:global(.bar-total) {
		display: grid;
		justify-items: start;
		min-height: var(--tap-target);
		padding: 0;
		border: 0;
		background: none;
		color: var(--cream);
		line-height: 1.2;
		cursor: pointer;
	}

	.amount {
		font-size: var(--text-lg);
		font-weight: 800;
		font-variant-numeric: tabular-nums;
	}

	.view {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		color: var(--cream-muted);
		font-size: var(--text-xs);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	@media (min-width: 1024px) {
		.bar {
			display: none;
		}
	}
</style>
