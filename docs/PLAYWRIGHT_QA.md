# NagarLink Playwright QA

## Setup

Playwright is a development dependency (`@playwright/test`). Install repository dependencies with `npm ci`, then install Chromium with `npx playwright install chromium`. The suite uses the Chromium engine through the installed Microsoft Edge channel because Windows Application Control blocks the downloaded Playwright Chromium executable in this environment.

The base URL is fixed to `http://localhost:3000`. Playwright starts `npm run dev` and tests the local frontend. Auth session checks are mocked as signed out so the local frontend tests do not call the configured backend.

## Run

- `npm run test:e2e` runs the suite headlessly.
- `npm run test:e2e:headed` opens Chromium visibly.
- `npm run test:e2e:report` opens the last HTML report.

The Playwright configuration writes the HTML report to `playwright-report/`, screenshots and traces to `test-results/`, takes screenshots on failure, and retains traces on failure. These folders are ignored by Git.

## Coverage

The current suite checks homepage, public navigation and footer links, same-origin public-link response status, contact and foundation pages, image loading, browser console/page errors, failed requests, desktop/tablet/mobile overflow, navigation to Contact at each viewport, all public auth pages, payment return pages without a retained payment reference, auth form validation, mocked invalid-login feedback, and the unauthorized information page.

Anonymous access is checked against the four dashboard entry routes with mocked unauthenticated API responses. If dedicated QA accounts are provided, role dashboard, navigation, session persistence, and logout checks use these environment variables: `E2E_CITIZEN_EMAIL` / `E2E_CITIZEN_PASSWORD`, `E2E_STAFF_EMAIL` / `E2E_STAFF_PASSWORD`, `E2E_MANAGER_EMAIL` / `E2E_MANAGER_PASSWORD`, and `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`. The role tests are skipped unless that role's email and password are both set. Use dedicated QA accounts only.

Invalid login is intercepted in the browser and returns a synthetic 401; it does not send test credentials to production. If dedicated role credentials are supplied, role tests log in and out with those accounts to verify session behavior. No registration, work request, quotation, payment, assignment, attachment, feedback, or account-management mutation is performed.

## Blocked coverage

Dedicated Citizen, Staff, Manager, and Admin credentials are configured only in the ignored local `.env.e2e`. Authenticated dashboard/session/navigation checks pass. Workflows that would change production records remain blocked unless a staging environment or explicitly approved test records are provided. Responsive data-table and dashboard-dialog checks require authenticated records and are not claimed as business-workflow coverage.

## Execution record

Run on 2026-12-14 against the local Next.js development server at `http://localhost:3000`. Playwright started `npm run dev` and shut it down after the run. Auth endpoints are intercepted by the tests, so this local suite does not call the configured backend. No production records or payment flows were touched.

The companion security audit is documented in `docs/SECURITY_AUDIT.md`. The committed `.env.example` contains placeholders only; no configured credentials are included in reports, screenshots, traces, or tests.

## Authenticated role QA handoff

The configured frontend API is a remote Vercel backend, not a local backend. Role credentials were loaded only into the test process from the ignored `.env.e2e`; values were never printed or written to reports.

The existing role checks are read-only dashboard, role-navigation, session-refresh, and logout checks. They do not create requests, quotations, assignments, feedback, payments, or account changes. With `.env.e2e` loaded, all four roles passed these checks. No password was printed or changed.

The role-test harness now bypasses only the signed-out `auth/me` mock for authenticated dashboard tests, so future runs with dedicated credentials will exercise the real configured session endpoint. Public and anonymous tests remain backend-isolated.

The authenticated role tests cover dashboard identity, role navigation, refresh/session persistence, and logout. The read-only role smoke suite additionally visits 35 allowed dashboard routes and verifies one forbidden route redirects to `/unauthorized` for each role. Profile-page, every direct detail URL, and invalid/expired-session behavior remain outside this safe smoke scope.

The latest complete serial headed run with `.env.e2e` loaded produced **25 passed, 0 failed**: public/auth, responsive, keyboard/reduced-motion, and role-route smoke tests. TypeScript, Biome lint, and the production build passed.

### Citizen login diagnosis

A headed runtime diagnostic captured only statuses, response key shapes, role names, cookie metadata, and redirect URLs. Citizen's login request returned HTTP 201 with `data.accessToken` and `data.refreshToken`; the browser retained the normal auth cookie names, and the authenticated session eventually reached `/dashboard/citizen` in an 11.1-second run. Staff, Manager, and Admin followed the same flow successfully.

The original failure was a Playwright timing false negative: the role assertion used the default 5-second URL expectation, while the remote backend/session redirect sometimes required more than 10 seconds. The smallest fix raises that assertion to 15 seconds. The frontend's role parser, `roleRedirectPath`, and Citizen route guard required no change. No backend/account data was modified.

Node.js `v24.11.0`, npm/npx `11.21.3`, and `@playwright/test` `1.66.0` were already present; no runtime or package was installed or modified. Windows Application Control blocks Playwright's cached Chromium executable, so the headed suite used the installed Chromium-based Edge browser through Playwright's `msedge` channel.

The focused public/auth suite previously completed with **16 passed, 0 failed, and 4 skipped** without credentials. With `.env.e2e` configured, all four role tests and the additional route smoke checks pass.

The original failure traces show the Contact content container starting at x=116 on a 390px viewport and x=124 on a 768px viewport. In both cases, the AOS `fade-left` entrance applies a 100px rightward transform while content is not yet animated in. The local fix changes that element to `fade-up`, preserving the animation while removing horizontal translation. The existing grid, spacing, buttons, and desktop layout are unchanged.

Before screenshots and traces from the original failure are retained in `qa-artifacts/`. Stable before/after Contact screenshots are in `qa-artifacts/`; the after captures come from the local run. The final run also captures homepage screenshots in `test-results/`. TypeScript check, Biome lint, and the Next.js production build all passed. The homepage image test no longer mutates Next Image attributes before hydration, and the root HTML now declares the configured smooth-scroll behavior. Remaining dev-only notices include Google Identity initialization and an above-the-fold image LCP hint; neither produced a test failure. The HTML report is at `playwright-report/index.html`.
