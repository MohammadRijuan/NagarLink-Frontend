# Release readiness

## Repository readiness

- [x] Frontend setup and public environment variables are documented in `README.md` and `.env.example`.
- [x] API coverage and backend-only callbacks are recorded in `API_COVERAGE.md`.
- [x] Local `.env*` files are ignored; `.env.example` remains trackable and contains placeholders only.
- [x] Payment return pages fetch backend payment state and never infer success from the return URL.
- [x] TypeScript, Biome lint, and the Next.js production build pass.
- [x] Headed Edge browser QA covers public pages, Contact overflow, images/console errors, all four roles, 35 allowed role routes, and forbidden-route redirects.

## Required deployment configuration

1. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed API origin plus `/api/v1`.
2. Configure Google OAuth authorized origins and the matching backend client ID if Google sign-in is enabled.
3. Add the production frontend origin to the backend credentialed CORS allowlist. HTTPS and credentialed cookies are required.
4. Configure backend app URL, SSLCommerz sandbox/live credentials, Cloudinary, and callback reachability.
5. Confirm callback redirects target `/payment/success`, `/payment/failed`, `/payment/cancelled`, and `/payment/under-review`.
6. Deploy with a Next.js 16-compatible server runtime unless the project explicitly authorizes a static-export refactor.

## Safe verification completed

- Full serial headed Playwright suite: **25 passed, 0 failed**.
- Four authenticated role tests passed: Citizen, Staff, Manager, Admin.
- Read-only role smoke passed for all four roles, including allowed routes and forbidden-route redirects.
- TypeScript, Biome, and production build passed; 61 routes generated.
- No production records, invitations, quotations, assignments, uploads, feedback, or payments were mutated.

## Release blockers

- Request-to-feedback, assignment completion/review, attachment upload, and duplicate-feedback workflows require safe staging records and were not mutated in the remote dataset.
- SSLCommerz sandbox callback and assignment creation were not executed; no real payment was initiated.
- The project’s static-export expectation conflicts with dynamic ID routes and default image optimization. Choose a supported server deployment or authorize an export refactor.
- Confirm the documented API health-route 404, production CORS/cookie allowlist, Google OAuth origins, and payment callback configuration.
- Full keyboard/screen-reader audit and production-origin smoke remain outstanding.

## Current gate

The frontend is ready for review, but production release is **not yet accepted** until deployment mode and external integration/staging requirements are resolved. See `docs/FINAL_APPLICATION_AUDIT.md`.
