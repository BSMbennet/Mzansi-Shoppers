# Mzansi Shoppers — Production Website Build Specification

**Repository:** `BSMbennet/Mzansi-Shoppers`  
**Market:** South Africa  
**Product promise:** Your retail accounts. Your rewards. One place.

> This is the implementation contract for the product. The current application is a functional local/demo foundation, not a production financial-data service. Live retailer balances require written authorisation, approved APIs, customer consent, security review and retailer certification where applicable.

## 1. Product scope

Build an independent platform for South African consumers to organise retail accounts, available retail credit, loyalty memberships, payment reminders and account history.

The platform does not issue credit, make credit decisions, process payments, transfer loyalty points or represent retailers. Never scrape private retailer endpoints, bypass authentication or collect retailer passwords. Clearly label every data point as **live retailer connection**, **manually entered**, **customer imported** or **demonstration data**. Display its last-updated time.

### Core customer outcomes
- Register, authenticate and manage a secure profile.
- Add, view, edit and remove retail accounts.
- Record credit limits, outstanding balances and payment dates.
- See available credit and a transparent combined buying-power figure.
- Manage loyalty programmes, points and reward expiry dates.
- Create and complete reminders.
- Review balance history, notifications and insights.
- Export personal data and request account deletion.
- Contact support and control privacy/notification preferences.

### Buying-power rules
For each eligible open credit account: `available = max(0, credit_limit - outstanding_balance)`. Sum only accounts with known, sufficiently current limits and balances. Exclude closed accounts, loyalty points, vouchers and promotional rewards. Missing values are unknown, not zero. Label estimates and stale data. Buying power is not cash, income or a recommendation to spend.

## 2. Roles and access

- **Visitor:** public pages and waitlist/contact forms.
- **Customer:** own profile, accounts, loyalty, reminders, notifications and privacy requests.
- **Support agent:** minimum necessary support access, audited.
- **Admin:** explicit role-based access to users, retailers, integrations, support, content and audit logs.
- **Integration service:** narrowly scoped credentials and permissions for approved retailer adapters.

Every server operation must authorise the current identity and resource ownership. Hiding a link in the UI is not access control. Customers must never read or mutate another customer's data.

## 3. Complete route inventory

### Public
`/`, `/how-it-works`, `/features`, `/retailers`, `/partners`, `/about`, `/contact`, `/faq`, `/security`, `/privacy`, `/terms`, `/cookies`, `/waitlist`.

### Authentication
`/auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`, `/auth/mfa`.

### Customer
`/app`, `/app/accounts`, `/app/accounts/new`, `/app/accounts/:id`, `/app/loyalty`, `/app/reminders`, `/app/insights`, `/app/notifications`, `/app/settings/profile`, `/app/settings/security`, `/app/settings/privacy`, `/app/settings/notifications`, `/app/help`.

### Admin
`/admin`, `/admin/users`, `/admin/retailers`, `/admin/integrations`, `/admin/support`, `/admin/audit`, `/admin/content`.

Each route needs a meaningful page, working navigation, responsive layout, loading/empty/error/success states, validation and appropriate access protection. Do not ship dead buttons or placeholder links.

## 4. Public website content

Home page: navigation, clear hero, product explanation, dashboard preview, account tracking, loyalty, reminders, privacy/security explanation, retailer directory, FAQs, registration/waitlist CTA and legal footer. Additional public pages explain how it works, features, retailer integration status, partnerships, company, contact, FAQs, security, privacy, terms and cookies. Contact and waitlist forms require server validation, abuse protection and consent handling. Do not imply retailer endorsement or partnership without permission.

## 5. Customer application

### Dashboard
Cards for account count, outstanding balance, available retail credit, upcoming due dates and known loyalty rewards. Include recently updated accounts, notifications and reminders. Allow navigation to account details, account creation, loyalty, insights and settings.

### Accounts
Fields: id, owner id, retailer id, display name, masked reference, account type, credit limit, outstanding balance, available credit, minimum payment (optional), due date, statement date, status, data source, last-updated, created and updated timestamps. Types include store credit, credit account, loyalty membership and other supported membership. Statuses include active, pending, unavailable, disconnected and closed. Validate monetary values and dates. Confirm destructive actions. Never store unnecessary account secrets.

### Loyalty
Programme name, retailer, masked membership reference, points balance, monetary value only if reliably established, expiry date, source and last-updated time. Support add/edit/remove, history and expiry reminders. Do not invent points-to-cash conversion rates.

### Reminders and notifications
Reminder types: payment due, statement available, reward expiry, account review and custom. Customers can create, edit, complete and delete reminders. Start with in-app notifications; add transactional email only with preferences, consent and delivery monitoring. Never send marketing without appropriate consent.

### Insights
Show balance history, outstanding-balance trends, available-credit trends and due-date summaries. Charts must identify date range and source. Do not fabricate history; show an honest empty state when data is insufficient.

### Settings and privacy
Profile editing, verified email changes, password/MFA/session controls, communication preferences, consent history, connected-account overview, data export and deletion request. Deletion must account for legal retention obligations and be confirmed securely.

## 6. Admin

Admin overview: aggregate registered/active customers, account counts, retailer configuration, integration health and support queue. User management must mask sensitive data and audit access. Retailer management supports directory details, descriptions, logo permissions, active status and integration status: planned, discussion, development, sandbox, approved, live, paused or retired. Only authorised and tested integrations can be live. Integration monitoring shows last success/failure, health and safe error summaries; never expose secrets. Support queue and content management must be permissioned. Audit important admin/security actions and protect logs from unauthorised changes.

## 7. Architecture and repository layout

Recommended production stack: Next.js App Router, React, TypeScript, Tailwind, Zod, PostgreSQL, Supabase Auth/DB (or an equivalent reviewed provider), Vitest, Playwright, GitHub Actions and Vercel. Use current stable versions, lock dependencies and keep frontend/backend boundaries clear. A modular monolith is preferred over premature microservices.

```text
frontend/
  app/ (public, auth, app, admin, api)
  components/ features/ hooks/ lib/ types/ public/ tests/
backend/
  src/modules/{users,accounts,retailers,loyalty,reminders,notifications,integrations,support,admin}
  src/{middleware,services,config,database,utils}
  tests/
database/
  migrations/ seeds/
docs/
  architecture.md api.md security.md privacy.md deployment.md retailer-integrations.md
.github/workflows/ci.yml
```

Inspect and preserve existing useful code before restructuring. Keep frontend and backend in separate folders.

## 8. Data model

Create migrations, foreign keys, indexes, unique constraints, transactions and retention policies for:
- `profiles`: auth user id, names, email, phone, role, status, timestamps.
- `retailers`: name, slug, description, approved logo/site URLs, integration status, active flag.
- `retail_accounts`: owner, retailer, display name, masked reference, type, limit, balance, available amount, minimum payment, due date, status, source and timestamps.
- `balance_snapshots`: account/owner, limit, balance, available amount, source and recorded time.
- `loyalty_programmes`: owner, retailer, programme, masked reference, points, known monetary value, expiry, source and timestamps.
- `reminders`: owner, optional account, type, title, description, due time, status and timestamps.
- `notifications`: owner, type, title, message, read time and created time.
- `consents`: owner, type, policy version, granted state, grant/withdraw times.
- `integration_connections`: retailer, status, provider reference, last sync/error times; secrets belong in a secret manager, not plaintext columns.
- `support_requests`: owner, subject, message, status, assignee and timestamps.
- `audit_logs`: actor, action, resource type/id, safe metadata and timestamp.

Enable row-level security. Derive ownership from the authenticated session, never a client-supplied user id. Keep service-role keys server-side only.

## 9. API contract

Use versioned REST endpoints under `/api/v1` with authentication, Zod/request validation, consistent error responses and pagination:
- Accounts: GET/POST `/accounts`; GET/PATCH/DELETE `/accounts/:id`; GET `/accounts/:id/history`.
- Retailers: GET `/retailers`, GET `/retailers/:id`; admin create/update/deactivate.
- Loyalty: GET/POST `/loyalty`; GET/PATCH/DELETE `/loyalty/:id`.
- Reminders: GET/POST `/reminders`; PATCH/DELETE `/reminders/:id`.
- Notifications: GET `/notifications`; mark one/all read.
- Privacy: GET/PATCH `/privacy/consents`; POST `/privacy/export`; POST `/privacy/deletion-request`.
- Support: POST/GET `/support`; GET `/support/:id`.
- Admin: overview, users, integrations, audit logs and support queue.

Every endpoint must independently enforce authentication, authorisation, ownership and validation. Use rate limits and safe error messages.

## 10. Retailer integration contract

Use a common adapter interface for authentication, permitted account discovery, balance retrieval, account status, permitted loyalty retrieval, normalisation, rate-limit handling, retries and sync logs. Each retailer requires written permission, approved API documentation, sandbox and production credentials, data-sharing terms, customer consent, security review and certification where required. Respect retailer rate limits and terms. Store tokens in a managed secret store; encrypt and rotate them. Use backoff, idempotency and sync observability. Do not activate an integration before approval. Until then, manual entry/import/demo mode must remain fully usable and honestly labelled.

## 11. Security, privacy and compliance

Require HTTPS, secure sessions, strong authentication, MFA support, server-side validation, parameterised database access, XSS/CSRF protections as applicable, rate limiting, secure headers, RBAC, RLS, managed secrets, encryption at rest/in transit, backups, dependency scanning, audit logs and incident response. Never commit secrets or log passwords, tokens or full account references.

Design for POPIA: identify responsible party/operators, publish accurate notices, specify purposes, minimise collection, obtain/record appropriate consent, support access/correction/deletion requests, set retention periods, assess processors and cross-border transfers, secure information, appoint/designate an Information Officer where required, and establish breach response. Obtain South African legal review before launch; implementation alone is not a legal compliance certification.

## 12. UX and accessibility

Mobile-first responsive design for phone, tablet and desktop. Establish design tokens for colour, typography, spacing, buttons, inputs, cards, tables, dialogs, toasts and states. Use semantic HTML, keyboard navigation, visible focus, labels, screen-reader support, contrast, accessible validation, reduced motion and WCAG 2.2 AA as the target. Provide useful loading, empty, offline, error and success states.

## 13. Testing and quality gates

Unit-test buying-power maths, monetary/date validation, status rules, reminders, permissions and source labels. API-test success, invalid input, unauthenticated/unauthorised access, missing/duplicate records, pagination and rate limits. Playwright-test registration, verification, login, add/edit/delete account, dashboard updates, reminders, loyalty, insights, settings, export and logout. Test admin separately. Explicitly test cross-customer access denial and role escalation prevention.

CI on pull requests: install, format, lint, typecheck, unit/API tests, build and dependency/security checks. Block release on failures. Document any skipped tests.

## 14. Environments and operations

Maintain local, staging and production environments. Production needs hosting, database, auth, domain/DNS, HTTPS, transactional email, monitoring, error reporting, encrypted backups, secret configuration and rollback procedure. Never copy production customer data into test. Monitor uptime, API errors, auth failures, DB health, integration failures, notification delivery and suspicious access.

## 15. SEO and commercial readiness

Public pages need unique titles/descriptions, Open Graph metadata, canonical URLs, sitemap, robots rules, fast loading and structured data where appropriate. Use clear South African English. Design subscription entitlements so they can be added later, but do not charge for unavailable integrations or features. Future tiers may include free basic tracking and paid advanced reminders/insights; pricing, billing, cancellation and refunds need separate review.

## 16. Delivery phases

1. **Foundation:** public site, auth, dashboard, account CRUD, manual balances, loyalty, reminders, notifications, settings, admin, migrations, security, tests and deployment.
2. **Integration readiness:** adapters, consent, secure tokens, sync scheduler, monitoring, sandbox and error handling.
3. **Approved integrations:** retailer-by-retailer permission, legal/security review, sandbox certification, staged rollout and monitoring.
4. **Growth:** subscriptions, advanced insights, more programmes, mobile apps and partner portal.

## 17. Definition of done

A feature is complete only when its route/UI, persistence, validation, authentication, authorisation, loading/empty/error/success states, mobile layout, accessibility and automated tests work. Core buttons cannot be decorative. Mock data cannot silently replace production functionality.

Release checklist:
- [ ] All public, auth, customer and admin routes implemented.
- [ ] Authentication, email verification and password recovery work.
- [ ] Account and loyalty CRUD persist correctly.
- [ ] Buying-power calculations are correct and transparent.
- [ ] Reminders and notifications work.
- [ ] Settings, export and deletion workflows work.
- [ ] Admin permissions and audit logging work.
- [ ] Migrations, RLS and cross-customer tests pass.
- [ ] API and end-to-end tests pass.
- [ ] Mobile and accessibility review complete.
- [ ] Monitoring, backups and rollback configured.
- [ ] POPIA/legal review complete.
- [ ] No misleading live integration claims remain.

## 18. Coding-agent execution instructions

Repository: `BSMbennet/Mzansi-Shoppers`.

1. Inspect the current repository and preserve useful work.
2. Keep frontend and backend in separate folders.
3. Implement in small, reviewable stages against this specification.
4. Build real persistence, authentication and authorisation; do not fake these with browser-only state in production.
5. Add migrations, seed data, tests, `.env.example` and setup/deployment documentation.
6. Use fictional sample data only in demo/development and label it.
7. Never collect retailer passwords, scrape private endpoints or expose secrets.
8. Do not mark retailer integrations live without written authorisation and tested APIs.
9. Do not leave dead buttons or unimplemented routes.
10. Run the available checks and fix failures before claiming completion.
11. If credentials, approvals or infrastructure are unavailable, document the blocker and provide a safe working fallback.
12. Report completed pages, endpoints, migrations, tests/results, build/deployment status, required credentials/approvals and remaining work.

**Final standard:** a customer can securely register, manage their own retail accounts and loyalty programmes, track balances, set reminders, review insights and control their data. The product is transparent about data sources and is safe to extend into authorised live retailer integrations.
