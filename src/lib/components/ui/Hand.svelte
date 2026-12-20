<script lang="ts">
	/*
	 * The master hand (Janhavi's reference): a hand with a white lace cuff
	 * pinching something between thumb and fingers. It is placed so that
	 * the pinch, the point where cards or notes are held, sits exactly at
	 * its parent's origin (0, 0); the parent positions that point.
	 *
	 * flip "none": arm from the bottom-left, as drawn.
	 * flip "x": mirrored, so the arm comes from the bottom-right.
	 * flip "y": upside down, so the arm comes down from the top-left.
	 *
	 * Decorative, and it ignores the pointer so whatever it holds stays clickable.
	 */
	interface Props {
		flip?: 'none' | 'x' | 'y';
		/** Rendered width; the height follows the picture. */
		width?: string;
		/** Extra turn about the pinch, in degrees. */
		turn?: number;
	}

	let { flip = 'none', width = '320px', turn = 0 }: Props = $props();

	const flips = { none: 'scale(1, 1)', x: 'scale(-1, 1)', y: 'scale(1, -1)' };
</script>

<img
	class="hand"
	src="/images/illustrations/hand.webp"
	alt=""
	aria-hidden="true"
	width="640"
	height="837"
	draggable="false"
	style:--w={width}
	style:transform={`rotate(${turn}deg) ${flips[flip]}`}
/>

<style>
	/* The pinch is at 69% across, 36% down the picture. */
	.hand {
		position: absolute;
		left: calc(var(--w) * -0.69);
		top: calc(var(--w) * 837 / 640 * -0.36);
		width: var(--w);
		max-width: none;
		height: auto;
		transform-origin: 69% 36%;
		pointer-events: none;
		user-select: none;
		filter: drop-shadow(0 14px 22px rgb(0 0 0 / 0.5));
	}
</style>
