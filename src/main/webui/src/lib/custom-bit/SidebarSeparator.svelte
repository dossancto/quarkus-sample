<script lang="ts">
	import { getContext } from 'svelte';

	interface Props {
		title: string;
	}

	const props: Props = $props();

	type SidebarContext = {
		isOpen: () => boolean;
		isMobile: () => boolean;
	};

	const SIDEBAR_CONTEXT_KEY = 'custom-bit-sidebar';
	const sidebar = getContext<SidebarContext>(SIDEBAR_CONTEXT_KEY);

	const shouldShow = $derived(!sidebar.isMobile() && sidebar.isOpen());
</script>

<div class={shouldShow ? 'mt-2' : 'my-4'}>
	{#if shouldShow}
		<p class="ml-2 hidden text-xs font-bold text-muted-foreground md:block">{props.title}</p>
	{/if}
</div>
