import { flushSync } from 'svelte';
import { prefersReducedMotion } from './motion';

/*
 * Shared-element transition: the product photo grows from the card into the
 * variant panel. The card's photo and the panel's photo get the same
 * view-transition-name for one transition, and the browser morphs one into
 * the other (styles in global.css). Browsers without the API, and reduced
 * motion, just open the panel.
 */
export const PHOTO_TRANSITION = 'product-photo';

export function openWithPhotoTransition(from: HTMLElement | null | undefined, open: () => void) {
	if (!from || prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
		open();
		return;
	}
	from.style.viewTransitionName = PHOTO_TRANSITION;
	document.startViewTransition(() => {
		// Old snapshot taken: hand the name over to the panel's photo.
		from.style.viewTransitionName = '';
		flushSync(open);
	});
}
