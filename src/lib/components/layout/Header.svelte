<script lang="ts">
	import { Heart } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { ui } from '#lib/state/ui.svelte.ts';
	import BagBadge from './BagBadge.svelte';

	interface Props {
		title: string | null;
		bagCount: number;
		wishlistCount: number;
	}

	let { title, bagCount, wishlistCount }: Props = $props();

	let wishLabel = $derived(
		wishlistCount === 0 ? 'Wishlist, nothing saved yet' : `Wishlist, ${wishlistCount} saved`
	);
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
			<!-- The wishlist is the listing's "Saved" filter: the heart opens the
			     listing with it switched on. -->
			<a
				class={['icon', { saved: wishlistCount > 0 }]}
				href={resolve('/')}
				aria-label={wishLabel}
				onclick={() => (ui.showSaved = true)}
			>
				<Heart size={22} aria-hidden="true" fill={wishlistCount > 0 ? 'currentColor' : 'none'} />
				{#if wishlistCount > 0}
					<span class="count" aria-hidden="true">{wishlistCount}</span>
				{/if}
			</a>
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
		min-width: 0;
		overflow: hidden;
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-lg);
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Narrow phones: the side columns take what they need and the title gives way. */
	@media (max-width: 420px) {
		.inner {
			grid-template-columns: auto minmax(0, 1fr) auto;
		}

		.title {
			font-size: var(--text-md);
		}
	}

	.actions {
		grid-column: 3;
		justify-self: end;
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}

	.icon {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		border-radius: var(--radius-pill);
		color: var(--cream);
	}

	.icon:hover {
		background: var(--surface-raised);
	}

	/* Something saved: a coral heart, so the cream count badge stands apart. */
	.icon.saved {
		color: var(--coral);
	}

	.count {
		position: absolute;
		top: 4px;
		right: 2px;
		display: grid;
		place-items: center;
		min-width: 18px;
		height: 18px;
		padding: 0 5px;
		border-radius: var(--radius-pill);
		background: var(--cream);
		color: var(--night);
		font-size: var(--text-xs);
		font-weight: 800;
		line-height: 1;
	}

	@media (min-width: 1024px) {
		.wordmark,
		.title {
			font-size: var(--text-xl);
		}
	}
</style>
