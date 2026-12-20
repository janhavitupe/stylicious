<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from '#lib/utils/motion.ts';

	/*
	 * The translucent "campaign" art in the listing's side gutters: a column of
	 * house-style motifs (hanger, coupon card, rupee note, bag, dog bank, heart)
	 * at 10% opacity. It drifts at 0.3× the scroll speed for a little depth.
	 * Only shown where the gutters are wide enough that it can never sit
	 * behind text, prices or buttons; static under reduced motion. Decorative.
	 */
	type Motif = 'hanger' | 'coupon' | 'note' | 'bag' | 'bank' | 'heart';

	const LEFT: Motif[] = ['hanger', 'coupon', 'note', 'bag', 'bank', 'heart'];
	const RIGHT: Motif[] = ['bag', 'heart', 'hanger', 'bank', 'note', 'coupon'];

	let offset = $state(0);

	onMount(() => {
		if (prefersReducedMotion()) return;
		let frame = 0;
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => (offset = window.scrollY * -0.3));
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => {
			window.removeEventListener('scroll', onScroll);
			cancelAnimationFrame(frame);
		};
	});
</script>

{#snippet strip(motifs: Motif[])}
	<div class="strip" style:transform={`translateY(${offset}px)`}>
		<!-- Twice over, so the column outlasts the parallax on a long page. -->
		{#each [...motifs, ...motifs] as motif, i (i)}
			<svg viewBox="0 0 100 140">
				{#if motif === 'hanger'}
					<path class="line" d="M50 14 Q50 4 58 6 Q64 9 58 16 L50 24" />
					<path class="line" d="M50 24 L14 46 H86 Z" />
					<path class="coral" d="M30 46 H70 L84 128 H16 Z" />
				{:else if motif === 'coupon'}
					<rect class="cream" x="18" y="14" width="64" height="104" rx="8" />
					<text class="index" x="28" y="40">15%</text>
					<rect class="dash" x="28" y="62" width="44" height="16" rx="3" />
				{:else if motif === 'note'}
					<rect
						class="green"
						x="10"
						y="40"
						width="80"
						height="50"
						rx="5"
						transform="rotate(-12 50 65)"
					/>
					<circle class="seal" cx="50" cy="65" r="13" />
					<text class="rupee" x="50" y="72">₹</text>
				{:else if motif === 'bag'}
					<path class="line" d="M36 46 Q36 22 50 22 Q64 22 64 46" />
					<path class="coral" d="M20 46 H80 L74 124 H26 Z" />
					<text class="mark" x="50" y="94">S.</text>
				{:else if motif === 'bank'}
					<path class="blue" d="M12 62 L50 28 L88 62 Z" />
					<rect class="cream" x="20" y="62" width="60" height="50" />
					<rect class="blue" x="40" y="80" width="20" height="32" rx="2" />
					<rect class="blue" x="8" y="112" width="84" height="14" rx="6" />
				{:else}
					<path
						class="coral"
						d="M50 116 L18 82 Q4 66 16 50 Q30 34 50 54 Q70 34 84 50 Q96 66 82 82 Z"
					/>
				{/if}
			</svg>
		{/each}
	</div>
{/snippet}

<div class="gutter left" aria-hidden="true">{@render strip(LEFT)}</div>
<div class="gutter right" aria-hidden="true">{@render strip(RIGHT)}</div>

<style>
	.gutter {
		display: none;
	}

	/* From 1360px the gutters are at least 80px wide: room for the art, clear of content. */
	@media (min-width: 1360px) {
		.gutter {
			position: fixed;
			top: var(--header-height);
			bottom: var(--footer-height);
			display: block;
			width: min(140px, calc((100vw - var(--content-max)) / 2 - 24px));
			overflow: hidden;
			opacity: 0.1;
			pointer-events: none;
		}
	}

	.left {
		left: 12px;
	}

	.right {
		right: 12px;
	}

	.strip {
		display: grid;
		gap: var(--space-7);
		padding-top: var(--space-6);
		will-change: transform;
	}

	.right .strip {
		padding-top: calc(var(--space-6) + 90px);
	}

	svg {
		width: 100%;
		height: auto;
	}

	.line {
		fill: none;
		stroke: var(--cream);
		stroke-width: 3px;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.coral,
	.cream,
	.green,
	.blue {
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
	}

	.coral {
		fill: var(--coral);
	}

	.cream {
		fill: var(--cream);
	}

	.green {
		fill: var(--note-green);
	}

	.blue {
		fill: var(--bank-blue);
	}

	.seal {
		fill: #a8dcbd;
	}

	.dash {
		fill: none;
		stroke: var(--night);
		stroke-width: 2px;
		stroke-dasharray: 4 3;
	}

	.index,
	.rupee,
	.mark {
		font-family: var(--font-display);
		font-style: italic;
		font-weight: 800;
	}

	.index {
		fill: var(--coral);
		font-size: 18px;
	}

	.rupee {
		fill: #1f4532;
		font-size: 20px;
		text-anchor: middle;
	}

	.mark {
		fill: var(--cream);
		font-size: 26px;
		text-anchor: middle;
	}
</style>
