import { prefersReducedMotion } from './motion';

/*
 * "It went in the bag": a small copy of what was added (a product thumbnail,
 * or a coupon chip) flies from where it was tapped to the header bag icon.
 *
 * The bag badge waits for the landing before showing the new count (see
 * BagBadge's use of whenLanded), so the sequence reads: fly, land, badge pops.
 * Under reduced motion nothing flies and the count updates at once.
 */

const FLY_MS = 400;

let landing: Promise<void> = Promise.resolve();

/** Resolves when the most recent flight has landed (at once if none is flying). */
export function whenLanded(): Promise<void> {
	return landing;
}

type Payload = { image: string } | { label: string };

export function flyToBag(from: Element | null | undefined, payload: Payload): Promise<void> {
	const target = document.querySelector('[data-bag-target]');
	if (
		!from ||
		!target ||
		prefersReducedMotion() ||
		typeof Element.prototype.animate !== 'function'
	) {
		return Promise.resolve();
	}

	const start = from.getBoundingClientRect();
	const end = target.getBoundingClientRect();

	const flyer = document.createElement('img' in payload ? 'img' : 'span');
	flyer.className = 'image' in payload ? 'flyer flyer-image' : 'flyer flyer-chip';
	flyer.setAttribute('aria-hidden', 'true');
	if (flyer instanceof HTMLImageElement && 'image' in payload) {
		flyer.src = payload.image;
		flyer.alt = '';
	} else if ('label' in payload) {
		flyer.textContent = payload.label;
	}
	document.body.append(flyer);

	// Start centred on the source, end centred on the bag icon.
	const size = flyer.getBoundingClientRect();
	const x0 = start.left + start.width / 2 - size.width / 2;
	const y0 = start.top + start.height / 2 - size.height / 2;
	const dx = end.left + end.width / 2 - (x0 + size.width / 2);
	const dy = end.top + end.height / 2 - (y0 + size.height / 2);
	flyer.style.left = `${x0}px`;
	flyer.style.top = `${y0}px`;

	const animation = flyer.animate(
		[
			{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
			{
				transform: `translate(${dx * 0.6}px, ${dy * 0.4 - 40}px) scale(0.7)`,
				opacity: 1,
				offset: 0.6
			},
			{ transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0.4 }
		],
		{ duration: FLY_MS, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
	);

	landing = animation.finished.then(
		() => flyer.remove(),
		() => flyer.remove()
	);
	return landing;
}
