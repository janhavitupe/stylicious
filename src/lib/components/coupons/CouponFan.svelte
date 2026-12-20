<script lang="ts">
	import CouponCard from './CouponCard.svelte';
	import type { CouponEntry } from './types';

	/*
	 * A hand holding coupons fanned out like playing cards. Each card turns
	 * 12° from its neighbour about a point well below the hand, so the cards
	 * spread into an arc. Hover or keyboard focus slides a card up out of the
	 * fan along its own tilt (straightening it would move it out from under the
	 * pointer and make it flicker). The first card, the best offer, sits in
	 * front and slightly raised.
	 * Arrow keys move along the fan; Tab still works too.
	 */
	interface Props {
		entries: CouponEntry[];
		/** Mirrors the hand for the right side ("Locked"). */
		side: 'left' | 'right';
		/** Names the fan for screen readers, e.g. "Coupons you can use". */
		label: string;
		onopen: (entry: CouponEntry) => void;
	}

	let { entries, side, label, onopen }: Props = $props();

	const STEP_DEG = 12;

	function angleFor(index: number): number {
		const middle = (entries.length - 1) / 2;
		return (index - middle) * STEP_DEG;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
		const buttons = Array.from(
			(event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button')
		);
		const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
		if (current === -1) return;
		const step = event.key === 'ArrowRight' ? 1 : -1;
		const next = (current + step + buttons.length) % buttons.length;
		buttons[next].focus();
		event.preventDefault();
	}
</script>

<!-- role="toolbar" is the ARIA pattern for a row of buttons moved through with arrow keys. -->
<div class={['fan', side]} role="toolbar" tabindex="-1" aria-label={label} {onkeydown}>
	{#each entries as entry, i (entry.coupon.code)}
		<div
			class={['slot', { raised: entry.best || entry.applied }]}
			style:--angle={`${angleFor(i)}deg`}
			style:z-index={entries.length - i}
		>
			<CouponCard {entry} {onopen} />
		</div>
	{/each}

	<!-- The hand, drawn in the house style. It sits over the bottom of the
	     cards like a grip and ignores the pointer, so cards stay clickable. -->
	<svg class="hand" viewBox="0 0 220 150" aria-hidden="true">
		<path
			class="skin"
			d="M40 150 V92 Q40 64 66 58 L150 44 Q176 40 180 62 Q182 76 168 82 L120 92 Q178 88 190 104 Q198 120 176 126 L120 132 L110 150 Z"
		/>
		<path class="line" d="M120 92 Q100 96 96 110 M120 132 Q104 128 100 116" />
		<!-- shirt cuff -->
		<path class="cuff" d="M28 150 V112 Q28 100 40 98 H62 V150 Z" />
	</svg>
</div>

<style>
	.fan {
		position: relative;
		height: calc(var(--card-h) + 110px);
		--card-w: 118px;
		--card-h: 168px;
	}

	.slot {
		--lift: 0px;
		position: absolute;
		left: 50%;
		bottom: 64px;
		margin-left: calc(var(--card-w) / -2);
		/* Pivot 1.2 card-heights below the card: a wide, natural arc. */
		transform-origin: 50% 220%;
		transform: rotate(var(--angle)) translateY(var(--lift));
		transition: transform var(--dur-base) var(--ease-out);
	}

	.raised {
		--lift: -14px;
	}

	/* Hover (pointer devices) or keyboard focus: slide up out of the fan. */
	@media (hover: hover) {
		/* Above a keyboard-focused card (20), so the card under the pointer always wins. */
		.slot:hover {
			--lift: -32px;
			z-index: 30 !important;
		}
	}

	.slot:focus-within {
		--lift: -32px;
		z-index: 20 !important;
	}

	.hand {
		position: absolute;
		left: 50%;
		bottom: 0;
		width: 190px;
		margin-left: -70px;
		z-index: 15;
		pointer-events: none;
	}

	.right .hand {
		margin-left: -120px;
		transform: scaleX(-1);
	}

	.skin {
		fill: #e8c4a0;
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
	}

	.line {
		fill: none;
		stroke: #9a6e4a;
		stroke-width: 2px;
		stroke-linecap: round;
	}

	.cuff {
		fill: var(--bank-blue);
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
	}

	@media (min-width: 768px) {
		.fan {
			--card-w: 150px;
			--card-h: 212px;
		}
		.hand {
			width: 230px;
			margin-left: -84px;
		}
		.right .hand {
			margin-left: -146px;
		}
	}
</style>
