/*
 * CSS animations already switch off under prefers-reduced-motion (see
 * tokens.css), but Svelte's JS-driven animations (transition:, animate:flip,
 * tweened) need to be told. Pass their durations through motionMs().
 */

export function prefersReducedMotion(): boolean {
	if (typeof window === 'undefined' || !window.matchMedia) return false;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The given duration, or 0 when the user has asked for less motion. */
export function motionMs(ms: number): number {
	return prefersReducedMotion() ? 0 : ms;
}
