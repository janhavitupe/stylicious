<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/*
	 * A pill toggle, for category filters and sizes.
	 * `selected` is exposed as aria-pressed, so screen readers hear "pressed".
	 * `struck` draws a line through an unavailable option (an out-of-stock size)
	 * so the reason is visible, not only shown by a faded colour.
	 */
	interface Props extends HTMLButtonAttributes {
		selected?: boolean;
		struck?: boolean;
		children: Snippet;
	}

	let { selected = false, struck = false, children, ...rest }: Props = $props();
</script>

<button type="button" class={['chip', { selected, struck }]} aria-pressed={selected} {...rest}>
	{@render children()}
</button>

<style>
	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		min-width: var(--tap-target);
		min-height: var(--tap-target);
		padding: 0 var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
		color: var(--cream);
		font-weight: 600;
		font-size: var(--text-sm);
		cursor: pointer;
		transition:
			background-color var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out);
	}

	.chip:hover:not(:disabled) {
		border-color: var(--cream-muted);
	}

	.selected {
		background: var(--cream);
		color: var(--night);
		border-color: var(--cream);
	}
	.selected:hover:not(:disabled) {
		border-color: var(--cream);
	}

	.chip:disabled {
		cursor: not-allowed;
		color: var(--cream-muted);
	}

	.struck {
		text-decoration: line-through;
		text-decoration-thickness: 2px;
	}
</style>
