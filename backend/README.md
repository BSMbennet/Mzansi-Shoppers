# Backend demo API

Node.js 18+ demo API. Run with:

```bash
npm start
```

Default URL: `http://localhost:4000`.

## Endpoints

- `GET /api/health`
- `GET /api/retailers`
- `GET|POST /api/accounts`
- `PATCH|DELETE /api/accounts/:id`
- `GET|POST /api/loyalty`
- `PATCH|DELETE /api/loyalty/:id`
- `GET|POST /api/reminders`
- `PATCH|DELETE /api/reminders/:id`

JSON request bodies are validated for required fields and non-negative amounts. CORS defaults to `http://localhost:3000`; set `CORS_ORIGIN` to the exact trusted origin when running a local frontend server. Set `PORT` to change the listening port.

## Critical limitations

This API is a demonstration only:
- Records are in memory and reset when the process restarts.
- There is no authentication or per-customer authorisation.
- There is no database, row-level security, durable audit log or production rate limiting.
- It does not connect to retailers and contains fictional seed data.

Do not use it with real customer information or deploy it as a production API. Follow the production requirements in `../PRODUCTION_BUILD_SPEC.md`.
