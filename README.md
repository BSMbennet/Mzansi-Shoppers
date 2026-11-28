# Mzansi Shoppers

A South African retail-account wallet concept: one place to understand retail credit, account reminders and loyalty benefits.

## Repository structure

- `frontend/` — responsive customer-facing website/demo dashboard.
- `backend/` — lightweight Node.js API for demo account data and health checks.

## Current status

This is an investor/retailer pitch prototype. It uses fictional demo data only. It does **not** connect to TFG, Mr Price, Woolworths, Shoprite or any other retailer, and it does not retrieve live balances.

## Run locally

### Backend
```bash
cd backend
npm start
```
API listens on `http://localhost:4000`.

### Frontend
Open `frontend/index.html` in a browser, or serve the folder with any static web server. Set `window.MZANSI_API_BASE` before loading the page if you want it to call the backend.

## Important before production

Live account information requires official retailer agreements, authorised APIs, customer consent, security controls and a POPIA review. Never collect retailer passwords or represent sample values as live balances.
