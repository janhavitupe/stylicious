<script lang="ts">
	import { Truck } from '@lucide/svelte';
	import { FREE_DELIVERY_THRESHOLD } from '#lib/domain/pricing.ts';
	import type { Rupees } from '#lib/domain/types.ts';
	import { formatINR } from '#lib/utils/format.ts';

	/* The gap comes from the price breakdown; this only shows it. */
	let { gap }: { gap: Rupees } = $props();

	let progress = $derived(
		Math.round(((FREE_DELIVERY_THRESHOLD - gap) / FREE_DELIVERY_THRESHOLD) * 100)
	);
</script>

<div class={['nudge', { done: gap === 0 }]}>
	<p>
		<Truck size={18} aria-hidden="true" />
		{#if gap > 0}
			Add <strong>{formatINR(gap)}</strong> more for free delivery
		{:else}
			You’ve unlocked free delivery
		{/if}
	</p>
	{#if gap > 0}
		<!-- A real progress element, so screen readers report how far along it is. -->
		<progress max="100" value={progress} aria-label="Progress to free delivery"></progress>
	{/if}
</div>

<style>
	.nudge {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	p {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-sm);
	}

	.done p {
		color: var(--note-green);
	}

	/* Unlocked: a small green pill, centred at the top of the bag. */
	.nudge.done {
		justify-self: center;
		padding: var(--space-2) var(--space-5);
		border-color: rgb(124 196 155 / 0.7);
		border-radius: var(--radius-pill);
		background: rgb(20 40 30 / 0.7);
	}

	progress {
		width: 100%;
		height: 6px;
		appearance: none;
		border: 0;
		border-radius: var(--radius-pill);
		overflow: hidden;
		background: var(--surface-raised);
	}

	progress::-webkit-progress-bar {
		background: var(--surface-raised);
	}

	progress::-webkit-progress-value {
		background: var(--note-green);
		border-radius: var(--radius-pill);
		transition: width var(--dur-base) var(--ease-out);
	}

	progress::-moz-progress-bar {
		background: var(--note-green);
		border-radius: var(--radius-pill);
	}
</style>
