# Legacy server-only code

These files are the SvelteKit server side of the previous version of this app (BFF proxy, cookie based
auth and server `load` functions that talk to the old backend). They were moved out of `src/` because the
app now runs as a single page application served by Quinoa: SvelteKit does not run them, and in dev mode
they would still intercept navigation (for example `hooks.server.ts` redirects every `/app` request
without the old cookies).

Paths mirror their original location under `src/`. Move a file back to `src/` to use it again.
