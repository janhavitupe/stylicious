<script lang="ts">
	import type { Snippet } from 'svelte';

	/* A numbered step on the checkout page: "1 Delivery address", "2 Payment method". */
	interface Props {
		id: string;
		step: number;
		title: string;
		actions?: Snippet;
		children: Snippet;
	}

	let { id, step, title, actions, children }: Props = $props();
</script>

<section class="section" aria-labelledby={id}>
	<div class="head">
		<h2 {id}><span class="step" aria-hidden="true">{step}</span> {title}</h2>
		{@render actions?.()}
	</div>
	{@render children()}
</section>

<style>
	.section {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-5);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		min-height: var(--tap-target);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-lg);
		font-weight: 700;
	}

	.step {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border: 1px solid var(--cream-muted);
		border-radius: var(--radius-pill);
		font-size: var(--text-sm);
		font-variant-numeric: tabular-nums;
	}
</style>
