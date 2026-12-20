<script lang="ts">
	import type { Snippet } from 'svelte';

	/*
	 * The checkout, printed on an invented ₹500 note (Janhavi's "vintage
	 * engraved" mockup). The note is a fixed-size window that scrolls inside;
	 * its paper is a tile (frame, guilloche, medallions, security thread and
	 * the engraved portrait) that repeats as you scroll, so a long order runs
	 * across a stack of notes instead of stretching one.
	 *
	 * Everything inside is "printed": the colour tokens are swapped for ink on
	 * paper, so panels are transparent with engraved outlines, never solid fills.
	 */
	let { children }: { children: Snippet } = $props();
</script>

<!-- tabindex lets keyboard users scroll the note; the label names it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="bill" role="region" aria-label="Order summary" tabindex="0">
	<div class="print">
		<svg class="banner" viewBox="0 0 520 96" aria-hidden="true">
			<path
				class="ribbon-tail"
				d="M40 40 L4 40 L22 60 L4 80 L60 80 Z M480 40 L516 40 L498 60 L516 80 L460 80 Z"
			/>
			<path class="ribbon" d="M40 22 Q260 0 480 22 L480 74 Q260 52 40 74 Z" />
			<path class="ribbon-line" d="M50 30 Q260 9 470 30 M50 66 Q260 45 470 66" />
			<text x="260" y="58">ORDER SUMMARY</text>
		</svg>

		{@render children()}
	</div>
</div>

<style>
	.bill {
		/* Ink on paper: every component inside reads these instead of the dark theme. */
		--paper: #f3e7bf;
		--night: #f3e7bf;
		--surface: transparent;
		--surface-raised: rgb(46 74 51 / 0.08);
		--cream: #1f3526;
		--cream-muted: #4a5d45;
		--line: rgb(46 74 51 / 0.5);
		--note-green: #1d6a39;
		--coral: #b8322a;
		--coral-ink: #9e2a23;
		--on-coral: #fbf1d6;
		--grid-yellow: #b8322a;

		position: relative;
		width: 100%;
		max-width: 1000px;
		height: calc(100dvh - var(--header-height) - var(--footer-height) - 112px - 2 * var(--space-4));
		min-height: 360px;
		margin: 0 auto;
		overflow-y: auto;
		overscroll-behavior: contain;
		border-radius: 10px;
		color: var(--cream);
		font-family: var(--font-display);
		/* The note tile, repeated down the scroll; "local" makes it scroll with the print. */
		background-color: var(--paper);
		background-image: url('/images/illustrations/bill-500-narrow.svg');
		background-size: 100% auto;
		background-repeat: repeat-y;
		background-attachment: local;
		box-shadow:
			0 0 0 1px #c9b682,
			0 18px 40px rgb(0 0 0 / 0.55);
		scrollbar-color: #2e4a33 transparent;
	}

	.print {
		display: grid;
		gap: var(--space-5);
		align-content: start;
		padding: var(--space-5) 5% var(--space-7) 8%;
	}

	/* Phones: the printed sections drop their inner padding to give the fields room. */
	@media (max-width: 767px) {
		.print :global(.section) {
			padding: var(--space-4) var(--space-3);
		}
	}

	.banner {
		width: min(100%, 440px);
		height: auto;
		justify-self: center;
	}

	.ribbon {
		fill: rgb(46 74 51 / 0.07);
		stroke: #2e4a33;
		stroke-width: 2px;
	}

	.ribbon-tail {
		fill: rgb(46 74 51 / 0.14);
		stroke: #2e4a33;
		stroke-width: 1.5px;
		stroke-linejoin: round;
	}

	.ribbon-line {
		fill: none;
		stroke: #2e4a33;
		stroke-width: 0.8px;
		stroke-dasharray: 3 3;
	}

	.banner text {
		fill: #2e4a33;
		font-family: var(--font-display);
		font-size: 34px;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-anchor: middle;
	}

	@media (min-width: 768px) {
		.bill {
			background-image:
				url('/images/illustrations/bill-portrait-layer.webp'),
				url('/images/illustrations/bill-500.svg');
		}

		/* Print to the right of the portrait and security thread, under the corner medallions. */
		.print {
			padding: 12% 6% var(--space-7) 33%;
		}
	}

	@media (min-width: 1024px) {
		.bill {
			height: calc(100dvh - var(--header-height) - var(--footer-height) - 2 * var(--space-5));
		}
	}
</style>
