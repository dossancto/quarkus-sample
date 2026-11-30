<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import EyeBold from '@iconify-svelte/solar/eye-bold';
	export type AttachmentGalleryItem = {
		id?: string;
		name?: string;
		presignedUrl?: string;
	};

	interface Props {
		attachments?: AttachmentGalleryItem[];
		files?: File[];
		editable?: boolean;
		maxFiles?: number;
		description?: string;
		error?: string;
		onFilesChange?: (files: File[]) => void;
		onRemoveFile?: (index: number) => void;
		onRemoveAttachment?: (id: string) => void;
	}

	let {
		attachments = [],
		files = [],
		editable = false,
		maxFiles = 10,
		description = m['custom_bits.attachment_gallery.description'](),
		error = '',
		onFilesChange,
		onRemoveFile,
		onRemoveAttachment
	}: Props = $props();

	function previewType(file: File) {
		if (file.type.startsWith('image/')) return 'image';
		if (file.type.startsWith('video/')) return 'video';
		if (file.type.startsWith('audio/')) return 'audio';
		return 'file';
	}

	function fileUrl(file: File) {
		return URL.createObjectURL(file);
	}

	function attachmentType(attachment: AttachmentGalleryItem) {
		const extension = attachment.name?.split('.').pop()?.toLowerCase();
		if (extension && ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return 'image';
		if (extension && ['mp4', 'mov', 'avi', 'mkv'].includes(extension)) return 'video';
		if (extension && ['mp3', 'wav', 'aac'].includes(extension)) return 'audio';
		return 'file';
	}

	function selectFiles(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const available = Math.max(0, maxFiles - files.length);
		onFilesChange?.([...files, ...Array.from(input.files ?? []).slice(0, available)]);
		input.value = '';
	}
</script>

<div class="space-y-4">
	<div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
		<div>
			<h2 class="font-semibold">{m['custom_bits.attachment_gallery.title']()}</h2>
			<p class="mt-1 text-sm text-muted-foreground">{description}</p>
		</div>
		{#if editable}
			<input
				class="block max-w-full rounded-xs border border-border bg-background p-2 text-sm"
				type="file"
				multiple
				onchange={selectFiles}
				disabled={files.length >= maxFiles}
				accept=".jpg,.jpeg,.png,.gif,.webp,.mp4,.mov,.avi,.mkv,.pdf,.doc,.docx,.mp3,.wav,.aac"
			/>
		{/if}
	</div>

	<div class="flex max-w-full gap-3 overflow-x-auto pb-2">
		{#each attachments as attachment (attachment.id)}
			<div class="w-44 shrink-0 overflow-hidden rounded-xs border border-border bg-background">
				<div class="relative flex h-28 items-center justify-center bg-muted/40 p-2">
					{#if attachment.presignedUrl}
						<a
							href={attachment.presignedUrl}
							target="_blank"
							rel="noreferrer"
							class="absolute top-2 right-2 z-10 rounded-xs bg-background/90 p-1.5 text-muted-foreground shadow-sm hover:text-foreground"
							aria-label={m['custom_bits.attachment_gallery.open']({
								name: attachment.name ?? m['custom_bits.attachment_gallery.attachment']()
							})}
						>
							<EyeBold height="1rem" />
						</a>
					{/if}
					{#if attachment.presignedUrl && attachmentType(attachment) === 'image'}
						<img
							src={attachment.presignedUrl}
							alt={attachment.name ?? m['custom_bits.attachment_gallery.attachment']()}
							class="h-full max-h-28 w-full max-w-full object-contain"
						/>
					{:else if attachment.presignedUrl && attachmentType(attachment) === 'video'}
						<video
							src={attachment.presignedUrl}
							muted
							controls
							class="h-full max-h-28 w-full max-w-full object-contain"
						></video>
					{:else if attachment.presignedUrl && attachmentType(attachment) === 'audio'}
						<audio src={attachment.presignedUrl} controls class="w-full max-w-full"></audio>
					{:else}
						<span class="text-xs font-semibold text-muted-foreground uppercase"
							>{attachment.name?.split('.').pop() ??
								m['custom_bits.attachment_gallery.file']()}</span
						>
					{/if}
				</div>
				<div class="flex items-center justify-between gap-2 p-2">
					<span class="min-w-0 truncate text-xs" title={attachment.name}
						>{attachment.name ?? m['custom_bits.attachment_gallery.attachment']()}</span
					>
					{#if editable && attachment.id && onRemoveAttachment}
						<button
							class="text-xs text-destructive hover:underline"
							type="button"
							onclick={() => onRemoveAttachment?.(attachment.id!)}
							>{m['custom_bits.common.remove']()}</button
						>
					{/if}
				</div>
			</div>
		{/each}

		{#each files as file, index}
			<div class="w-44 shrink-0 overflow-hidden rounded-xs border border-border bg-background">
				<div class="relative flex h-28 items-center justify-center bg-muted/40 p-2">
					<a
						href={fileUrl(file)}
						target="_blank"
						rel="noreferrer"
						class="absolute top-2 right-2 z-10 rounded-xs bg-background/90 p-1.5 text-muted-foreground shadow-sm hover:text-foreground"
						aria-label={m['custom_bits.attachment_gallery.open']({ name: file.name })}
					>
						<EyeBold height="1rem" />
					</a>
					{#if previewType(file) === 'image'}
						<img
							src={fileUrl(file)}
							alt={file.name}
							class="h-full max-h-28 w-full max-w-full object-contain"
						/>
					{:else if previewType(file) === 'video'}
						<video
							src={fileUrl(file)}
							muted
							controls
							class="h-full max-h-28 w-full max-w-full object-contain"
						></video>
					{:else if previewType(file) === 'audio'}
						<audio src={fileUrl(file)} controls class="w-full max-w-full"></audio>
					{:else}
						<span class="text-xs font-semibold text-muted-foreground uppercase"
							>{file.name.split('.').pop() ?? m['custom_bits.attachment_gallery.file']()}</span
						>
					{/if}
				</div>
				<div class="flex items-center justify-between gap-2 p-2">
					<span class="min-w-0 truncate text-xs" title={file.name}>{file.name}</span>
					{#if editable && onRemoveFile}<button
							class="text-xs text-destructive hover:underline"
							type="button"
							onclick={() => onRemoveFile?.(index)}>{m['custom_bits.common.remove']()}</button
						>{/if}
				</div>
			</div>
		{/each}
		{#if files.length === 0 && attachments.length === 0}
			<p class="text-sm text-muted-foreground">{m['custom_bits.attachment_gallery.empty']()}</p>
		{/if}
	</div>
	{#if error}<p class="text-sm text-destructive">{error}</p>{/if}
</div>
