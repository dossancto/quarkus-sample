<script lang="ts">
	import { signOut } from '$lib/auth/session';
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages.js';
	import { initialsOf } from '$lib/components/images/image-files';
	import {
		ConfirmDialog,
		Sidebar,
		SidebarContent,
		SidebarFooter,
		SidebarGroup,
		SidebarHeader,
		SidebarItem,
		SidebarSeparator
	} from '$lib/custom-bit';
	import UserCircleBold from '@iconify-svelte/solar/user-circle-bold';
	import UserBold from '@iconify-svelte/solar/user-bold';
	import Tuning2Bold from '@iconify-svelte/solar/tuning-2-bold';
	import Buildings2Bold from '@iconify-svelte/solar/buildings-2-bold';
	import LogoutBold from '@iconify-svelte/solar/logout-2-bold';
	import ArrowLeftBold from '@iconify-svelte/solar/arrow-left-bold';

	let { children, data } = $props();
	let sidebarOpen = $state(data.sidebarOpen);
	let logoutDialogOpen = $state(false);

	function persistSidebarOpen(value: boolean) {
		sidebarOpen = value;
		if (browser)
			document.cookie = `sidebar_open=${value ? 'true' : 'false'}; path=/; max-age=31536000; samesite=lax`;
	}

	async function logout() {
		await signOut();
		await goto(resolve('/'), { invalidateAll: true });
	}
</script>

<div class="flex h-screen bg-background">
	<Sidebar title={m['settings.sidebar.title']()} open={sidebarOpen} onToggle={persistSidebarOpen}>
		<SidebarHeader>
			<div class="flex min-w-0 items-center gap-2.5">
				<span
					class="grid size-8 shrink-0 place-items-center overflow-hidden rounded-xs border border-border bg-background text-sm font-semibold text-foreground"
				>
					{#if data.organization.logoUrl}
						<img
							src={data.organization.logoUrl}
							alt={data.organization.name}
							class="h-full w-full object-contain"
						/>
					{:else}
						{initialsOf(data.organization.name)}
					{/if}
				</span>
				{#if sidebarOpen}
					<span class="hidden truncate text-sm font-semibold md:block"
						>{m['settings.sidebar.title']()}</span
					>
				{/if}
			</div>
		</SidebarHeader>
		<SidebarContent>
			<SidebarGroup
				title={m['settings.sidebar.profile']()}
				groupPath={['settings/preferences', 'settings/profile']}
			>
				{#snippet groupIcon()}<UserCircleBold height="1.2rem" />{/snippet}
				<SidebarItem
					href={resolve('/settings/preferences')}
					title={m['settings.sidebar.preferences']()}
					matchNested
				>
					{#snippet icon()}<Tuning2Bold height="1.2rem" />{/snippet}
				</SidebarItem>
				<SidebarItem
					href={resolve('/settings/profile/account')}
					title={m['settings.sidebar.account']()}
					matchNested
				>
					{#snippet icon()}<UserBold height="1.2rem" />{/snippet}
				</SidebarItem>
			</SidebarGroup>
			<SidebarSeparator title={m['settings.sidebar.organization']()} />
			<SidebarItem
				href={resolve('/settings/organization')}
				title={m['settings.sidebar.organization_details']()}
				matchNested
			>
				{#snippet icon()}<Buildings2Bold height="1.2rem" />{/snippet}
			</SidebarItem>
		</SidebarContent>
		<SidebarFooter>
			<SidebarItem title={m['settings.sidebar.logout']()} onclick={() => (logoutDialogOpen = true)}>
				{#snippet icon()}<LogoutBold height="1.2rem" />{/snippet}
			</SidebarItem>
			<SidebarItem href={resolve('/app')} title={m['settings.sidebar.go_back']()}>
				{#snippet icon()}<ArrowLeftBold height="1.2rem" />{/snippet}
			</SidebarItem>
		</SidebarFooter>
	</Sidebar>
	<main class="min-w-0 flex-1 overflow-auto">{@render children()}</main>
</div>

<ConfirmDialog
	bind:open={logoutDialogOpen}
	title={m['settings.logout_dialog.title']()}
	message={m['settings.logout_dialog.message']()}
	confirmLabel={m['settings.logout_dialog.confirm']()}
	onconfirm={logout}
/>
