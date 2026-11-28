# Backend API

Minimal Node.js HTTP API for the pitch prototype. No third-party packages are required (Node.js 18+).

## Run

```bash
npm start
```

## Routes

- `GET /api/health` — service health.
- `GET /api/retailers` — example supported-retailer list.
- `GET /api/accounts` — fictional sample accounts.

All endpoints are demo-only. There is no authentication, persistence, retailer API access or live balance retrieval. Do not deploy this API with real customer data. Before production, add authentication, authorisation, validation, rate limiting, audit logs, secure secret management, database encryption, consent management and a restrictive CORS allowlist.
