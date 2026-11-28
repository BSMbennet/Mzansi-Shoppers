# Frontend demo

Open `index.html` in a modern browser. No build step is required.

## Included interactions

- Public landing page and demo dashboard navigation.
- Add, edit and delete retail account entries.
- Buying-power calculation for eligible credit accounts.
- Add, edit and delete loyalty programmes.
- Create, complete and delete reminders.
- Account utilisation summary.
- Notification read state.
- Export local demo data as JSON.
- Reset demo data.
- Responsive layouts for desktop and mobile.

The app stores demo entries in this browser's local storage. It does not authenticate users, connect to the backend, persist to a server or retrieve live retailer information. Seed values are fictional; values added by a visitor are manually entered demo data.

Before production, implement the route inventory, secure auth, database persistence, authorisation, privacy workflows and accessibility/testing requirements in the root `PRODUCTION_BUILD_SPEC.md`.
