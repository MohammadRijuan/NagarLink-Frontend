import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, testInfo) => {
  // Authenticated role checks must observe the real session endpoint. All
  // anonymous/public checks remain isolated from the configured backend.
  if (testInfo.titlePath.some((title) => title.includes("authenticated dashboard"))) {
    return;
  }
  await page.route("**/auth/me", async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({}),
    }),
  );
});

const roleAccounts = [
  {
    role: "CITIZEN",
    navigation: "Citizen",
    email: process.env.E2E_CITIZEN_EMAIL,
    password: process.env.E2E_CITIZEN_PASSWORD,
    dashboard: "/dashboard/citizen",
    heading: "Your service dashboard",
    visibleLink: "My work requests",
    hiddenLink: "Invitations",
  },
  {
    role: "STAFF",
    navigation: "Service provider",
    email: process.env.E2E_STAFF_EMAIL,
    password: process.env.E2E_STAFF_PASSWORD,
    dashboard: "/dashboard/staff",
    heading: "Your provider dashboard",
    visibleLink: "Invitations",
    hiddenLink: "My work requests",
  },
  {
    role: "MANAGER",
    navigation: "Manager",
    email: process.env.E2E_MANAGER_EMAIL,
    password: process.env.E2E_MANAGER_PASSWORD,
    dashboard: "/dashboard/manager",
    heading: "Your coordination workspace",
    visibleLink: "Work requests",
    hiddenLink: "My work requests",
  },
  {
    role: "ADMIN",
    navigation: "Administrator",
    email: process.env.E2E_ADMIN_EMAIL,
    password: process.env.E2E_ADMIN_PASSWORD,
    dashboard: "/dashboard/admin",
    heading: "Your platform workspace",
    visibleLink: "Users",
    hiddenLink: "My work requests",
  },
] as const;

test(
  "login and registration pages render and validate empty forms",
  async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page.locator("main [role=alert]").first()).toBeVisible();

    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Register" })).toBeVisible();
    await page.getByRole("button", { name: "Register" }).click();
    await expect(page.locator("main [role=alert]").first()).toBeVisible();
  },
);

test("invalid login feedback is rendered using a mocked backend response", async ({ page }) => {
  let loginCalls = 0;
  await page.route("**/auth/login", async (route) => {
    loginCalls += 1;
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ message: "Invalid email or password." }),
    });
  });

  await page.goto("/login");
  await page.getByLabel("Email").fill("qa.invalid@example.invalid");
  await page.getByLabel("Password").fill("not-a-real-password");
  await page.getByRole("button", { name: "Login" }).click();
  await expect(
    page.locator("main [role=alert]").filter({
      hasText: "Invalid email or password.",
    }),
  ).toBeVisible();
  expect(loginCalls).toBe(1);
});

test("unauthorized information page renders", async ({ page }) => {
  await page.goto("/unauthorized");
  await expect(page.getByRole("heading", { name: "Unauthorized" })).toBeVisible();
  await expect(page.getByText(/does not grant access/i)).toBeVisible();
});

test("remaining public auth and payment return routes render safely", async ({ page }) => {
  // The first visit to each App Router route can compile it in Next dev.
  // Allow that local-only compilation without hiding assertion failures.
  test.setTimeout(90_000);
  const routes = [
    ["/forgot-password", "Forgot password"],
    ["/reset-password?email=qa@example.com", "Reset password"],
    ["/verify-email?email=qa@example.com", "Verify email"],
    ["/payment/success", "Payment return received"],
    ["/payment/failed", "Payment return received"],
    ["/payment/cancelled", "Payment return received"],
    ["/payment/under-review", "Payment return received"],
  ] as const;

  for (const [route, heading] of routes) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
  }

  await page.goto("/forgot-password");
  await page.getByRole("button", { name: "Send reset OTP" }).click();
  await expect(page.locator("main [role=alert]").first()).toBeVisible();

  await page.goto("/reset-password");
  await page.getByRole("button", { name: "Reset password" }).click();
  await expect(page.locator("main [role=alert]").first()).toBeVisible();

  await page.goto("/verify-email");
  await page.getByRole("button", { name: "Verify email" }).click();
  await expect(page.locator("main [role=alert]").first()).toBeVisible();
});

for (const dashboardPath of [
  "/dashboard/citizen",
  "/dashboard/staff",
  "/dashboard/manager",
  "/dashboard/admin",
]) {
  test(`anonymous user is redirected away from ${dashboardPath}`, async ({ page }) => {
    await page.goto(dashboardPath);
    await expect(page).toHaveURL(/\/login(?:\?|$)/);
    await expect(page.locator('nav[aria-label$="dashboard navigation"]')).toHaveCount(0);
  });
}

for (const account of roleAccounts) {
  test.describe(`${account.role} authenticated dashboard`, () => {
    test.skip(
      !account.email || !account.password,
      `Set E2E_${account.role}_EMAIL and E2E_${account.role}_PASSWORD to enable this read-only dashboard check.`,
    );

    test(`shows its own dashboard, persists its session, and logs out`, async ({ page }) => {
      await page.goto("/login");
      await page.getByLabel("Email").fill(account.email!);
      await page.getByLabel("Password").fill(account.password!);
      await page.getByRole("button", { name: "Login" }).click();
      await expect(page).toHaveURL(
        new RegExp(`${account.dashboard.replaceAll("/", "\\/")}(?:$|\\?)`),
        { timeout: 15_000 },
      );
      await expect(page.getByRole("heading", { name: account.heading })).toBeVisible();
      await page.reload();
      await expect(page.getByRole("heading", { name: account.heading })).toBeVisible();

      const roleNavigation = page.getByRole("navigation", {
        name: `${account.navigation} dashboard navigation`,
      });
      await expect(
        roleNavigation.getByRole("link", { name: account.visibleLink }),
      ).toBeVisible();
      await expect(
        roleNavigation.getByRole("link", { name: account.hiddenLink }),
      ).toHaveCount(0);

      await page.getByRole("button", { name: "Logout" }).click();
      await expect(page).toHaveURL(/\/login(?:\?|$)/);
    });
  });
}
