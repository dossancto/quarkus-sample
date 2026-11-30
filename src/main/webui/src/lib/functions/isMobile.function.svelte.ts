export function useMediaQuery(query: string) {
	let matches = $state(false);

	$effect(() => {
		const media = window.matchMedia(query);
		matches = media.matches;

		const update = () => {
			matches = media.matches;
		};

		media.addEventListener('change', update);

		return () => media.removeEventListener('change', update);
	});

	return {
		get current() {
			return matches;
		}
	};
}

export function useIsMobile() {
	return useMediaQuery('(max-width: 767px)');
}
