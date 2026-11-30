<script lang="ts">
	import FileDownloadBold from '@iconify-svelte/solar/file-download-bold';
	import { m } from '$lib/paraglide/messages';

	interface Props {
		href: string;
	}

	let { href }: Props = $props();
</script>

<a
	{href}
	download
	class="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-base font-medium text-primary-foreground hover:bg-primary/90"
>
	<FileDownloadBold width="1.2rem" height="1.2rem" />
	{m['export.pdf']()}
</a>
