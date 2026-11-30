<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { Pencil, X } from '@lucide/svelte';
	import {
		ACCEPTED_IMAGE_TYPES,
		MAX_IMAGE_SIZE_IN_MB,
		imageProblemOf,
		initialsOf
	} from './image-files';

	interface Props {
		file: File | null;
		currentImage?: string | null;
		name: string;
		alt: string;
		shape?: 'circle' | 'square';
		size?: 'md' | 'lg';
		disabled?: boolean;
	}

	let {
		file = $bindable(null),
		currentImage = null,
		name,
		alt,
		shape = 'circle',
		size = 'md',
		disabled = false
	}: Props = $props();

	let fileInput: HTMLInputElement;
	let problem = $state('');

	const previewUrl = $derived(file ? URL.createObjectURL(file) : null);
	const displayedImage = $derived(previewUrl ?? currentImage);

	$effect(() => {
		const url = previewUrl;
		return () => {
			if (url) URL.revokeObjectURL(url);
		};
	});

	function selectFile(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const selected = input.files?.[0];
		input.value = '';
		if (!selected) return;

		const selectedProblem = imageProblemOf(selected);

		if (selectedProblem === 'invalidType') {
			problem = m['image_picker.invalid_type']();
			return;
		}

		if (selectedProblem === 'tooLarge') {
			problem = m['image_picker.too_large']({ size: MAX_IMAGE_SIZE_IN_MB });
			return;
		}

		problem = '';
		file = selected;
	}

	function discard() {
		file = null;
		problem = '';
	}
</script>

<div class="space-y-2">
	<div class={`relative ${size === 'lg' ? 'h-50 w-50' : 'h-32 w-32'}`}>
		{#if displayedImage}
			<img
				src={displayedImage}
				{alt}
				class={`h-full w-full border border-border object-cover ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}`}
			/>
		{:else}
			<div
				class={`flex h-full w-full items-center justify-center border border-border bg-muted font-semibold text-muted-foreground ${shape === 'circle' ? 'rounded-full text-4xl' : 'rounded-xl text-5xl'}`}
				aria-hidden="true"
			>
				{initialsOf(name)}
			</div>
		{/if}

		<button
			type="button"
			class="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-sm text-foreground hover:bg-card disabled:cursor-not-allowed disabled:opacity-60"
			onclick={() => fileInput.click()}
			{disabled}
		>
			<Pencil size={14} />
			{m['image_picker.edit']()}
		</button>

		{#if file}
			<button
				type="button"
				class="absolute top-2 right-2 inline-flex items-center rounded-md border border-border bg-background p-1 text-foreground hover:bg-card disabled:cursor-not-allowed disabled:opacity-60"
				onclick={discard}
				{disabled}
				aria-label={m['image_picker.discard']()}
				title={m['image_picker.discard']()}
			>
				<X size={14} />
			</button>
		{/if}

		<input
			bind:this={fileInput}
			type="file"
			accept={ACCEPTED_IMAGE_TYPES.join(',')}
			class="hidden"
			{disabled}
			onchange={selectFile}
		/>
	</div>

	{#if problem}
		<p class="text-sm text-destructive">{problem}</p>
	{/if}
</div>
