<script lang="ts">
	import { ShoppingBag } from '@lucide/svelte';
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { whenLanded } from '#lib/utils/fly-to-bag.ts';

	let { count }: { count: number } = $props();

	// The number on the badge waits for anything flying into the bag to land,
	// so the pop happens on arrival. Screen readers get the new count at once.
	let shown = $state(untrack(() => count));
	$effect(() => {
		const next = count;
		void whenLanded().then(() => (shown = next));
	});

	// "Bag, 1 item" / "Bag, 3 items": the full phrase is what screen readers hear.
	let label = $derived(`Bag, ${count} ${count === 1 ? 'item' : 'items'}`);
</script>

<a class="bag" href={resolve('/bag')} aria-label={label} data-bag-target>
	<ShoppingBag size={22} strokeWidth={2} aria-hidden="true" />
	{#if shown > 0}
		<!-- {#key} re-creates the badge when the count changes, which replays the pop. -->
		{#key shown}
			<span class="badge" aria-hidden="true">{shown}</span>
		{/key}
	{/if}
</a>

<!-- A separate live region, because a changing aria-label is not announced reliably. -->
<span class="visually-hidden" aria-live="polite">{label}</span>

<style>
	.bag {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		border-radius: var(--radius-pill);
	}

	.bag:hover {
		background: var(--surface-raised);
	}

	.badge {
		position: absolute;
		top: 4px;
		right: 2px;
		min-width: 18px;
		height: 18px;
		padding: 0 5px;
		display: grid;
		place-items: center;
		font-size: var(--text-xs);
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		color: var(--on-coral);
		background: var(--coral);
		border-radius: var(--radius-pill);
		animation: pop var(--dur-base) var(--ease-spring);
	}

	@keyframes pop {
		0% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.25);
		}
		100% {
			transform: scale(1);
		}
	}
</style>
