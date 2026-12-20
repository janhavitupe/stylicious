<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	/*
	 * A labelled input with its error underneath. The label is always visible,
	 * and the hint and error are linked with aria-describedby, so a screen
	 * reader reads them with the field. The error region is polite-live: it is
	 * announced when it appears (after blur), not on every keystroke.
	 */
	interface Props extends Omit<HTMLInputAttributes, 'value' | 'id'> {
		id: string;
		label: string;
		value: string;
		error?: string | null;
		hint?: string;
		input?: HTMLInputElement | null;
	}

	let {
		id,
		label,
		value = $bindable(),
		error = null,
		hint,
		input = $bindable(null),
		...rest
	}: Props = $props();

	let describedBy = $derived(
		[hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
	);
</script>

<div class="field">
	<label for={id}>{label}</label>
	<input
		{id}
		bind:value
		bind:this={input}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedBy}
		{...rest}
	/>
	{#if hint}
		<p id="{id}-hint" class="field-hint">{hint}</p>
	{/if}
	<p id="{id}-error" class="field-error" aria-live="polite">{error ?? ''}</p>
</div>
