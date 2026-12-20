<script lang="ts">
	import { Minus, Plus } from '@lucide/svelte';

	/*
	 * − / number / + control. Used in the variant panel and on bag rows, so it
	 * lives in ui/ rather than bag/. At the minimum the − button is disabled:
	 * removing an item is a separate, deliberate action.
	 */
	interface Props {
		value: number;
		min?: number;
		max: number;
		/** What is being counted, for screen readers: "Quantity of Sage Linen Shirt". */
		label: string;
		onchange: (value: number) => void;
	}

	let { value, min = 1, max, label, onchange }: Props = $props();
</script>

<div class="stepper" role="group" aria-label={label}>
	<button
		type="button"
		aria-label="Decrease quantity"
		disabled={value <= min}
		onclick={() => onchange(value - 1)}
	>
		<Minus size={18} aria-hidden="true" />
	</button>
	<output aria-live="polite">{value}</output>
	<button
		type="button"
		aria-label="Increase quantity"
		disabled={value >= max}
		onclick={() => onchange(value + 1)}
	>
		<Plus size={18} aria-hidden="true" />
	</button>
</div>

<style>
	.stepper {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	button {
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--cream);
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		background: var(--surface-raised);
	}

	button:disabled {
		color: var(--line);
		cursor: not-allowed;
	}

	output {
		min-width: 2ch;
		text-align: center;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
</style>
