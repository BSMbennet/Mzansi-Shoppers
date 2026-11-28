# Mzansi Shoppers

**Your retail accounts. Your rewards. One place.**

Mzansi Shoppers is an independent South African retail-account and loyalty organiser concept. This repository contains a responsive interactive browser demo and a lightweight demo API.

## Repository

- `frontend/` — responsive single-page demo with dashboard, account management, loyalty, reminders, insights, notifications, settings, help and a public landing page.
- `backend/` — Node.js demo API with sample data and CRUD endpoints for accounts, loyalty programmes and reminders.
- `PRODUCTION_BUILD_SPEC.md` — complete product, architecture, route, data, API, security, compliance, testing and delivery specification.

## Run locally

### Frontend
Open `frontend/index.html` in a browser. The demo stores changes in the browser's local storage. No build step is required.

### Backend
Requires Node.js 18 or later:

```bash
cd backend
npm start
```

The API listens on `http://localhost:4000`.

Useful endpoints:
- `GET /api/health`
- `GET /api/retailers`
- `GET|POST /api/accounts`
- `PATCH|DELETE /api/accounts/:id`
- `GET|POST /api/loyalty`
- `PATCH|DELETE /api/loyalty/:id`
- `GET|POST /api/reminders`
- `PATCH|DELETE /api/reminders/:id`

## Important status and limitations

This is a **functional demonstration foundation, not a production-ready financial-data service**.

- Browser data is stored locally and is not synced to the API.
- API data is held in memory and is lost when the server restarts.
- The API has no authentication, database, customer isolation, admin role system, scheduled notifications or production observability.
- No retailer integrations are active.
- Starting account figures are fictional. Newly entered figures are manual demo data.
- No retailer passwords are requested or accepted.

Do not deploy this demo API for real customer data or expose it as a production service. Complete the requirements in `PRODUCTION_BUILD_SPEC.md` before production use, including PostgreSQL persistence, secure authentication, authorisation, row-level security, secrets management, tests, monitoring and legal/privacy review.

## Retailer integration policy

Live balances require formal retailer authorisation, approved APIs, customer consent, security review and any required certification. Never scrape private retailer endpoints or imply that a planned integration is live. Retailer names are illustrative; no affiliation or endorsement is implied.

## Next production milestones

1. Replace browser-only and in-memory demo persistence with PostgreSQL.
2. Add secure customer authentication, email verification, MFA and role-based access.
3. Implement all specified public, customer and admin routes.
4. Add row-level security, audit logs, export/deletion workflows and POPIA review.
5. Add automated unit, API, security and end-to-end tests.
6. Integrate retailers only after written approval and technical onboarding.
