<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/*
	 * One button for the whole app.
	 * - primary: coral, for the single main action on a screen (Add to bag, Pay).
	 * - secondary: outlined, for other actions (Apply, Clear filters).
	 * - ghost: text only, for low-key actions (Remove, Replay).
	 * Pass `href` to get a link that looks like a button (Start shopping).
	 */
	interface Props extends HTMLButtonAttributes {
		variant?: 'primary' | 'secondary' | 'ghost';
		size?: 'md' | 'lg';
		fullWidth?: boolean;
		href?: string;
		children: Snippet;
	}

	let {
		variant = 'primary',
		size = 'md',
		fullWidth = false,
		href,
		type = 'button',
		children,
		...rest
	}: Props = $props();
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass an already-resolved href -->
	<a class={['btn', variant, size, { full: fullWidth }]} {href}>
		{@render children()}
	</a>
{:else}
	<button class={['btn', variant, size, { full: fullWidth }]} {type} {...rest}>
		{@render children()}
	</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		min-height: var(--tap-target);
		padding: 0 var(--space-5);
		border: 1px solid transparent;
		border-radius: var(--radius-pill);
		font-weight: 700;
		font-size: var(--text-md);
		font-variant-numeric: tabular-nums;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		transition:
			transform var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out);
	}

	.btn:active:not(:disabled) {
		transform: scale(0.97);
	}

	.lg {
		min-height: 52px;
		padding: 0 var(--space-6);
		font-size: var(--text-lg);
	}

	.full {
		width: 100%;
	}

	.primary {
		background: var(--coral);
		color: var(--on-coral);
	}
	.primary:hover:not(:disabled) {
		background: var(--coral-ink);
	}

	.secondary {
		background: transparent;
		color: var(--cream);
		border-color: var(--cream-muted);
	}
	.secondary:hover:not(:disabled) {
		border-color: var(--cream);
		background: var(--surface-raised);
	}

	.ghost {
		background: transparent;
		color: var(--cream);
		padding: 0 var(--space-3);
	}
	.ghost:hover:not(:disabled) {
		background: var(--surface-raised);
	}

	/* Disabled stays readable (not just faded out) so the label still explains itself. */
	.btn:disabled {
		cursor: not-allowed;
		background: var(--surface-raised);
		color: var(--cream-muted);
		border-color: var(--line);
	}
</style>
