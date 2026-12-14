# STARDEU engineering notes

- Read docs/PRODUCT.md and docs/DATA.md before changing product behavior.
- Keep calculations and version replay pure in src/domain. Keep IndexedDB access in src/data and pixel drawing in src/art. UI components should use the current view state, including its historical date.
- Preserve the two independent databases. Never replace a personal archive with a demo seed. Do not send user data to external services.
- Every persisted user change must remain replayable. Write media, events, checkpoints and the current projection atomically. Preserve old event keys and add migrations for incompatible changes.
- Treat user media as private. Use only the fictional demo for tests and screenshots. Draw original assets, retain licensing information and avoid emoji as icons.
- Run npm run check, npm test, npm run build and npm run e2e. Use npm run test:pages for service worker and base path changes. Use npm run screenshots to update the documented demo.
- Keep public deployment manual. Do not publish a repository, push to a remote or deploy without explicit authorization.
