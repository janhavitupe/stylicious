<script lang="ts">
	import { resolve } from '$app/paths';
	import BagBadge from './BagBadge.svelte';

	let { title, bagCount }: { title: string | null; bagCount: number } = $props();
</script>

<header class="header">
	<div class="inner">
		<a class="wordmark" href={resolve('/')} aria-label="Stylicious, home">
			Stylicious<span class="dot" aria-hidden="true">.</span>
		</a>

		{#if title}
			<p class="title">{title}</p>
		{/if}

		<div class="actions">
			<!-- The wishlist icon joins here once the wishlist (a nice-to-have) exists. -->
			<BagBadge count={bagCount} />
		</div>
	</div>
</header>

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 50;
		background: var(--surface);
		border-bottom: 1px solid var(--line);
	}

	.inner {
		max-width: var(--content-max);
		height: var(--header-height);
		margin: 0 auto;
		padding: 0 var(--gutter);
		display: grid;
		/* Equal side columns keep the title truly centred. */
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: var(--space-3);
	}

	.wordmark {
		justify-self: start;
		font-family: var(--font-display);
		font-style: italic;
		font-weight: 600;
		font-size: var(--text-lg);
		letter-spacing: -0.01em;
		text-decoration: none;
	}

	.dot {
		color: var(--coral);
	}

	.title {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-lg);
		white-space: nowrap;
	}

	.actions {
		grid-column: 3;
		justify-self: end;
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}

	@media (min-width: 1024px) {
		.wordmark,
		.title {
			font-size: var(--text-xl);
		}
	}
</style>
