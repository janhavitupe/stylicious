<script lang="ts">
	import { X } from '@lucide/svelte';
	import { Dialog } from 'bits-ui';
	import Button from '#lib/components/ui/Button.svelte';
	import Chip from '#lib/components/ui/Chip.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import {
		ADDRESS_FIELDS,
		EMPTY_ADDRESS,
		INDIAN_STATES,
		addressFieldError,
		isAddressValid,
		type AddressField
	} from '#lib/domain/address.ts';
	import type { AddressDraft } from '#lib/domain/types.ts';
	import { addressErrorText } from '#lib/utils/checkout-copy.ts';

	/*
	 * "Add new address" sheet. Errors appear under a field once it has been
	 * left (blur), not while the shopper is still typing; after that they
	 * update live so they disappear as soon as the field is fixed.
	 */
	interface Props {
		open: boolean;
		onsave: (draft: AddressDraft) => void;
	}

	let { open = $bindable(), onsave }: Props = $props();

	let draft = $state<AddressDraft>({ ...EMPTY_ADDRESS });
	let touched = $state<Partial<Record<AddressField, boolean>>>({});
	let nameInput = $state<HTMLInputElement | null>(null);
	let form = $state<HTMLFormElement>();

	function errorFor(field: AddressField): string | null {
		if (!touched[field]) return null;
		const error = addressFieldError(field, draft[field]);
		return error ? addressErrorText(field, error) : null;
	}

	const touch = (field: AddressField) => () => (touched[field] = true);

	function reset(isOpen: boolean) {
		if (!isOpen) return;
		draft = { ...EMPTY_ADDRESS };
		touched = {};
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!isAddressValid(draft)) {
			for (const field of ADDRESS_FIELDS) touched[field] = true;
			const first = ADDRESS_FIELDS.find((field) => addressFieldError(field, draft[field]));
			form?.querySelector<HTMLElement>(`#addr-${first}`)?.focus();
			return;
		}
		onsave(draft);
		open = false;
	}
</script>

<Dialog.Root bind:open onOpenChange={reset}>
	<Dialog.Portal>
		<Dialog.Overlay class="sheet-overlay" />
		<Dialog.Content
			class="sheet"
			onOpenAutoFocus={(event: Event) => {
				event.preventDefault();
				nameInput?.focus();
			}}
		>
			<div class="sheet-head">
				<Dialog.Title class="sheet-title">New address</Dialog.Title>
				<Dialog.Close class="sheet-close" aria-label="Close">
					<X size={22} aria-hidden="true" />
				</Dialog.Close>
			</div>
			<Dialog.Description class="visually-hidden">
				Where should we deliver? All fields are required.
			</Dialog.Description>

			<form bind:this={form} class="form" novalidate onsubmit={submit}>
				<div class="pair wide">
					<TextField
						id="addr-name"
						label="Full name"
						autocomplete="name"
						bind:value={draft.name}
						bind:input={nameInput}
						error={errorFor('name')}
						onblur={touch('name')}
					/>
					<TextField
						id="addr-mobile"
						label="Mobile number"
						type="tel"
						inputmode="numeric"
						autocomplete="tel-national"
						hint="10 digits, so the courier can call."
						bind:value={draft.mobile}
						error={errorFor('mobile')}
						onblur={touch('mobile')}
					/>
				</div>
				<TextField
					id="addr-line1"
					label="Flat, house no., building"
					autocomplete="address-line1"
					bind:value={draft.line1}
					error={errorFor('line1')}
					onblur={touch('line1')}
				/>
				<TextField
					id="addr-line2"
					label="Area, street"
					autocomplete="address-line2"
					bind:value={draft.line2}
					error={errorFor('line2')}
					onblur={touch('line2')}
				/>
				<div class="pair">
					<TextField
						id="addr-pin"
						label="PIN code"
						inputmode="numeric"
						maxlength={6}
						autocomplete="postal-code"
						bind:value={draft.pin}
						error={errorFor('pin')}
						onblur={touch('pin')}
					/>
					<TextField
						id="addr-city"
						label="City"
						autocomplete="address-level2"
						bind:value={draft.city}
						error={errorFor('city')}
						onblur={touch('city')}
					/>
				</div>
				<div class="field">
					<label for="addr-state">State</label>
					<select
						id="addr-state"
						autocomplete="address-level1"
						bind:value={draft.state}
						onblur={touch('state')}
						aria-invalid={errorFor('state') ? 'true' : undefined}
						aria-describedby={errorFor('state') ? 'addr-state-error' : undefined}
					>
						<option value="" disabled>Choose a state</option>
						{#each INDIAN_STATES as state (state)}
							<option value={state}>{state}</option>
						{/each}
					</select>
					<p id="addr-state-error" class="field-error" aria-live="polite">
						{errorFor('state') ?? ''}
					</p>
				</div>

				<fieldset class="labels">
					<legend>Save as</legend>
					<Chip selected={draft.label === 'home'} onclick={() => (draft.label = 'home')}>Home</Chip>
					<Chip selected={draft.label === 'work'} onclick={() => (draft.label = 'work')}>Work</Chip>
				</fieldset>

				<Button type="submit" size="lg" fullWidth>Save and deliver here</Button>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	.form {
		display: grid;
		gap: var(--space-4);
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-3);
	}

	/* Name and mobile share a row only where there is room. */
	.wide {
		grid-template-columns: 1fr;
	}

	@media (min-width: 768px) {
		.wide {
			grid-template-columns: 1fr 1fr;
		}
	}

	.labels {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		float: left;
		margin-right: var(--space-2);
		font-size: var(--text-sm);
		font-weight: 600;
	}
</style>
