import NavbarView from './NavbarView.svelte';
import NavbarSection from './NavbarSection.svelte';
import NavbarLink from './NavbarLink.svelte';

const Navbar = Object.assign(NavbarView, {
	Section: NavbarSection,
	NavLink: NavbarLink
});

export default Navbar;
export { NavbarSection, NavbarLink };
