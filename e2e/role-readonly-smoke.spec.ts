import { expect, test } from "@playwright/test";

const roleRoutes = [
  {
    role: "CITIZEN",
    email: "E2E_CITIZEN_EMAIL",
    password: "E2E_CITIZEN_PASSWORD",
    dashboard: "/dashboard/citizen",
    allowed: [
      "/dashboard/citizen",
      "/dashboard/citizen/requests",
      "/dashboard/citizen/assignments",
      "/dashboard/citizen/feedback",
    ],
    forbidden: "/dashboard/admin/users",
  },
  {
    role: "STAFF",
    email: "E2E_STAFF_EMAIL",
    password: "E2E_STAFF_PASSWORD",
    dashboard: "/dashboard/staff",
    allowed: [
      "/dashboard/staff",
      "/dashboard/staff/invitations",
      "/dashboard/staff/quotations",
      "/dashboard/staff/assignments",
      "/dashboard/staff/feedback",
      "/dashboard/staff/profile",
    ],
    forbidden: "/dashboard/admin/users",
  },
  {
    role: "MANAGER",
    email: "E2E_MANAGER_EMAIL",
    password: "E2E_MANAGER_PASSWORD",
    dashboard: "/dashboard/manager",
    allowed: [
      "/dashboard/manager",
      "/dashboard/manager/work-requests",
      "/dashboard/manager/assignments",
      "/dashboard/manager/feedback",
      "/dashboard/manager/invitations",
      "/dashboard/manager/quotations",
      "/dashboard/manager/staff",
      "/dashboard/manager/departments",
      "/dashboard/manager/categories",
    ],
    forbidden: "/dashboard/admin/users",
  },
  {
    role: "ADMIN",
    email: "E2E_ADMIN_EMAIL",
    password: "E2E_ADMIN_PASSWORD",
    dashboard: "/dashboard/admin",
    allowed: [
      "/dashboard/admin",
      "/dashboard/admin/work-requests",
      "/dashboard/admin/assignments",
      "/dashboard/admin/feedback",
      "/dashboard/admin/invitations",
      "/dashboard/admin/quotations",
      "/dashboard/admin/staff-applications",
      "/dashboard/admin/users",
      "/dashboard/admin/staff",
      "/dashboard/admin/departments",
      "/dashboard/admin/categories",
    ],
    forbidden: "/dashboard/citizen/requests",
  },
] as const;

for (const account of roleRoutes) {
  test(`read-only route smoke: ${account.role}`, async ({ page }) => {
    test.setTimeout(120_000);
    const email = process.env[account.email];
    const password = process.env[account.password];
    test.skip(!email || !password, `${account.role} credentials are not configured`);

    await page.goto("/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL(new RegExp(`${account.dashboard}(?:$|\\?)`), {
      timeout: 15_000,
    });

    for (const route of account.allowed) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(new RegExp(`${route}(?:$|\\?)`));
      await expect(page.locator("#dashboard-content")).toBeVisible({
        timeout: 15_000,
      });
    }

    await page.goto(account.forbidden, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/unauthorized(?:$|\?)/, {
      timeout: 15_000,
    });
  });
}
