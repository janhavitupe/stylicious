<script lang="ts">
	import Hand from '#lib/components/ui/Hand.svelte';
	import CouponCard from './CouponCard.svelte';
	import type { CouponEntry } from './types';

	/*
	 * A hand reaching into the table from a corner, holding coupons fanned
	 * like playing cards (after the sketch: one hand from the top-left, one
	 * from the bottom-right).
	 *
	 * - side "left": the arm comes down from the top-left and the cards hang
	 *   from the grip, spreading downwards.
	 * - side "right": the arm comes up from the bottom-right and the cards
	 *   stand up out of the grip.
	 * Card faces stay upright either way, so every deal is readable.
	 *
	 * The component is a single point (the grip) placed inside the parent's
	 * stage, which must be position: relative and clip the long sleeve.
	 * Hover or keyboard focus slides a card out of the fan along its own tilt;
	 * arrow keys move along the fan.
	 */
	interface Props {
		entries: CouponEntry[];
		side: 'left' | 'right';
		/** Names the fan for screen readers, e.g. "Coupons you can use". */
		label: string;
		onopen: (entry: CouponEntry) => void;
	}

	let { entries, side, label, onopen }: Props = $props();

	const STEP_DEG = 15;

	function angleFor(index: number): number {
		const middle = (entries.length - 1) / 2;
		// Hanging cards fan the other way, so the best card still leads on the left.
		return (index - middle) * STEP_DEG * (side === 'left' ? -1 : 1);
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

	<!-- The hand grips the bases of the cards; it ignores the pointer so cards stay clickable. -->
	<div class="hand">
		<Hand
			flip={side === 'left' ? 'y' : 'x'}
			width="var(--hand)"
			turn={side === 'left' ? -10 : 10}
		/>
	</div>
</div>

<style>
	/* The fan is a point: the grip. Everything is placed around it. */
	.fan {
		--card-w: 118px;
		--card-h: 168px;
		--hand: 230px;
		position: absolute;
		width: 0;
		height: 0;
	}

	.fan.left {
		left: 47%;
		top: 70px;
	}

	.fan.right {
		left: 53%;
		top: 232px;
	}

	.slot {
		--lift: 0px;
		position: absolute;
		left: calc(var(--card-w) / -2);
		transform: rotate(var(--angle)) translateY(var(--lift));
		transition: transform var(--dur-base) var(--ease-out);
	}

	/* Standing cards: bases tucked into the palm, pivot well below. */
	.right .slot {
		top: calc(14px - var(--card-h));
		transform-origin: 50% 220%;
	}

	/* Hanging cards: tops tucked into the palm, pivot well above. */
	.left .slot {
		top: -14px;
		transform-origin: 50% -120%;
	}

	/* "Out of the fan" is up for standing cards and down for hanging ones. */
	.right .raised {
		--lift: -14px;
	}
	.left .raised {
		--lift: 14px;
	}

	@media (hover: hover) {
		/* Above a keyboard-focused card (20), so the card under the pointer always wins. */
		.slot:hover {
			z-index: 30 !important;
		}
		.right .slot:hover {
			--lift: -36px;
		}
		.left .slot:hover {
			--lift: 36px;
		}
	}

	.slot:focus-within {
		z-index: 20 !important;
	}
	.right .slot:focus-within {
		--lift: -36px;
	}
	.left .slot:focus-within {
		--lift: 36px;
	}

	/* A zero-size anchor at the grip, above the cards. */
	.hand {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 15;
	}

	@media (min-width: 900px) {
		.fan {
			--card-w: 150px;
			--card-h: 212px;
			--hand: 290px;
		}

		.fan.left {
			left: 27%;
			top: 120px;
		}

		.fan.right {
			left: 73%;
			top: 450px;
		}
	}
</style>
