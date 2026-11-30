<script lang="ts">
	import DownloadMinimalisticBold from '@iconify-svelte/solar/download-minimalistic-bold';
	import FileDownloadBold from '@iconify-svelte/solar/file-download-bold';
	interface Props {
		csvUrl: string;
		pdfUrl: string;
	}
	let { csvUrl, pdfUrl }: Props = $props();

	let formatedCsvUrl = $derived(csvUrl.replace('/api', `/api/api`));
	let formatedPdfUrl = $derived(pdfUrl.replace('/api', `/api/api`));
</script>

<div class="flex gap-2">
	<a
		href={formatedCsvUrl}
		download
		class="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
		><DownloadMinimalisticBold width="1rem" /> CSV</a
	>
	<a
		href={formatedPdfUrl}
		download
		class="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
		><FileDownloadBold width="1rem" /> PDF</a
	>
</div>
