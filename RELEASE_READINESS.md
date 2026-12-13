# Release readiness

## Repository readiness

- [x] Frontend setup and required public environment variables are documented in `README.md` and `.env.example`.
- [x] Backend API contract and Postman links point to files that exist in this repository.
- [x] Endpoint coverage, including backend-only callbacks and unavailable live workflows, is recorded in `API_COVERAGE.md`.
- [x] Local `.env*` files are ignored by Git; `.env.local` is not tracked.
- [x] Payment return pages fetch the backend payment record and do not infer payment success from the return path.
- [x] Run TypeScript no-emit checking, the full Biome check, and a production Next.js 16 webpack build. All passed. The `npm` command itself is not on PATH, so the equivalent local CLI tools were invoked directly.
- [x] Start the production build and request 28 public, auth, payment, assignment, and feedback routes; all returned HTTP 200 without an application error page.
- [ ] Run keyboard, screen-reader, reduced-motion, and mobile/tablet/desktop checks against a running browser. The local server started, but the Windows computer-use helper failed twice with “native pipe is unavailable”; no browser UI verification was completed.

## Required deployment configuration

1. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed API origin plus `/api/v1`.
2. Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` only if Google sign-in is enabled. Add the production frontend origin to the Google OAuth authorized JavaScript origins and configure the matching backend `GOOGLE_CLIENT_ID`.
3. Add the production frontend origin to the backend credentialed CORS allowlist (`FRONTEND_URL` or `FRONTEND_ORIGINS`). Cookie authentication requires HTTPS and credentialed responses for the exact origin.
4. Configure backend `APP_URL`, SSLCommerz sandbox/live credentials, and SSLCommerz callback reachability on the backend deployment. Keep provider secrets out of frontend variables.
5. Confirm callback redirects target the deployed frontend's `/payment/success`, `/payment/failed`, `/payment/cancelled`, and `/payment/under-review` paths.
6. Deploy the frontend using the target host's Next.js 16 compatible runtime/build settings. Keep the previous frontend deployment available for rollback until smoke checks pass.

## Required production smoke checks

- Register/verify or sign in, refresh the page, confirm `/auth/me` restores the correct role, and sign out.
- Verify role redirects and that a disallowed role cannot open protected routes; verify backend authorization remains enforced.
- Exercise one Citizen request through quotation selection and SSLCommerz sandbox payment, then confirm the backend payment record and assignment state after the callback. Never treat the redirect as proof.
- Exercise an assignment upload, completion submission, review approval, and correction return using appropriate role accounts and real test records.
- Submit feedback once for a completed assignment and confirm the backend rejects a duplicate.
- Check public content, provider application, CORS/cookies, page errors, keyboard/focus behavior, and responsive layouts on the deployed origin.

## Current release gate

## Final QA classification

This checklist covers 21 acceptance checks reviewed in this audit.

### PASSED (8)

1. `.env.local` is present, ignored by Git, and not tracked; no secret values were printed.
2. `NEXT_PUBLIC_API_BASE_URL` matches the backend base URL in the acceptance brief; `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is configured.
3. TypeScript `tsc --noEmit` passes.
4. Full Biome check passes across 176 files.
5. Next.js 16.4.6 webpack production build passes and generates 61 static/partial-prerender routes.
6. Mocked access-token expiry test passes: protected request gets 401, refresh returns a new token, original request retries once and returns 200.
7. Local production runtime smoke: all 28 checked routes returned HTTP 200 without an app error page.
8. API connectivity: unauthenticated `GET /auth/me`, `GET /assignments`, and `GET /feedback` each return 401, confirming protected routes are mounted.

### FAILED (3)

1. Documented `GET /` health route returns 404 at the configured API base.
2. The supplied project context requires static export, but `next.config.ts` does not set `output: "export"`. There are 12 dynamic `[id]` route segments with no `generateStaticParams`, and the public site imports `next/image` with the default optimizer; the installed Next.js static-export guide lists these patterns as unsupported. The successful build is a Next.js server build, not a static export.
3. Prior QA recorded Google OAuth rejecting `http://localhost:3000` as an unauthorized JavaScript origin. Production OAuth origin authorization has not been demonstrated.

### BLOCKED (7)

1. Current authentication and role checks for Citizen, Staff, Manager, and Admin: no test login credentials are configured in the workspace/Postman collection.
2. Citizen request-to-feedback journey: no eligible completed Citizen assignment/feedback fixture is available.
3. Assignment evidence, completion, manager/admin review, and correction loop: the accessible dataset has no assignments.
4. Payment gateway callback/result and assignment creation: the earlier session remains `PENDING`; no payment was submitted, consistent with the no-real-payment rule.
5. Browser accessibility/responsive checks: browser host unavailable; HTTP route checks do not count as browser verification.
6. CORS preflight from the local frontend: the OPTIONS probe did not return an HTTP status. Earlier phase notes recorded a local-origin CORS refusal; this needs a fresh browser/API check.
7. Production deployment smoke test: no deployment target/origin or release credentials are configured.

### NOT TESTED (3)

1. Static-export build itself. The current source/configuration is structurally incompatible, so it was not enabled or built.
2. Inactive/deleted-account behavior across the live backend and frontend.
3. File type/size validation and Manager/Admin attachment deletion behavior; the backend contract does not specify all applicable limits/state rules.

Phase 12 is **not complete**. The static-export deployment mismatch, health-route discrepancy, prior local OAuth origin failure, missing test accounts/fixtures, unavailable browser, and absent production deployment target prevent production acceptance. Do not deploy to a static host under the current configuration. Choose a supported Next.js server deployment or authorize the architectural work needed to make the ID-based workflow statically exportable.
