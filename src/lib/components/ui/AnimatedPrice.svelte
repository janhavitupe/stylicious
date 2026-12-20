<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import type { Rupees } from '#lib/domain/types.ts';
	import { formatINR } from '#lib/utils/format.ts';
	import { motionMs } from '#lib/utils/motion.ts';

	/*
	 * A rupee amount that counts to its new value (250 ms) when it changes, so
	 * the shopper sees the total react to what they did. Screen readers get only
	 * the final value, never the in-between numbers.
	 */
	interface Props {
		value: Rupees;
		/** Shown before the amount, e.g. "−" for discounts. */
		prefix?: string;
	}

	let { value, prefix = '' }: Props = $props();

	const shown = Tween.of(() => value, { duration: motionMs(250), easing: cubicOut });
</script>

<span class="amount">
	<span aria-hidden="true">{prefix}{formatINR(Math.round(shown.current))}</span>
	<span class="visually-hidden">{prefix}{formatINR(value)}</span>
</span>

<style>
	.amount {
		font-variant-numeric: tabular-nums;
	}
</style>
