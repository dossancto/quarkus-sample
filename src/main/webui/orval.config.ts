import { defineConfig } from 'orval';

export default defineConfig({
	backendAPI: {
		input: './src/lib/orval/inputs/backend-scheme.json',
		output: {
			mode: 'tags-split',
			target: './src/lib/orval/generated',
			client: 'svelte-query',
			override: {
				operations: {
					ListClientNames: {
						query: {
							useInfinite: true,
							useInfiniteQueryParam: 'page'
						}
					},
					ListClients: {
						query: {
							useInfinite: true,
							useInfiniteQueryParam: 'page'
						}
					},
					ListCarrierDetails: {
						query: {
							useInfinite: true,
							useInfiniteQueryParam: 'page'
						}
					},
					GetApiDeliveries: {
						query: {
							useInfinite: true,
							useInfiniteQueryParam: 'page'
						}
					},
					GetApiTripsCards: {
						query: {
							useInfinite: true,
							useInfiniteQueryParam: 'page'
						}
					},
					ListFleetCosts: {
						query: {
							useInfinite: true,
							useInfiniteQueryParam: 'Page'
						}
					}
				},

				mutator: {
					path: './src/lib/orval/api/backend-mutator.ts',
					name: 'customFetch'
				}
			}
		}
	},

	keycloakAPI: {
		input: './src/lib/orval/inputs/keycloak-scheme.json',
		output: {
			mode: 'single',
			target: './src/lib/orval/keycloak/generated/keycloak.ts',
			client: 'svelte-query',
			override: {
				mutator: {
					path: './src/lib/orval/keycloak/keycloak-mutator.ts',
					name: 'keycloakFetch'
				}
			}
		}
	}
});
