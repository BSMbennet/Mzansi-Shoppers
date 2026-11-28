# Architecture status

The current repository contains a static browser demo and an in-memory Node.js demo API. They are intentionally not connected and are not production infrastructure.

The target architecture is documented in [PRODUCTION_BUILD_SPEC.md](../PRODUCTION_BUILD_SPEC.md): Next.js/TypeScript frontend, modular backend, PostgreSQL, managed authentication, server-side authorisation, row-level security and retailer adapters activated only after written approval.

Do not treat the demo localStorage or in-memory arrays as durable customer storage.
