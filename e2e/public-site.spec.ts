import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep local UI checks independent from the configured production API.
  await page.route("**/auth/me", async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({}),
    }),
  );
});

test("homepage, public navigation, and footer render", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/NagarLink/);
  await expect(
    page.getByRole("heading", { level: 1, name: /Need a skilled worker/i }),
  ).toBeVisible();
  await expect(page.locator("#services")).toBeVisible();

  const primaryNav = page.getByRole("navigation", {
    name: "Primary navigation",
  });
  await expect(
    primaryNav.getByRole("link", { name: "Services" }),
  ).toHaveAttribute("href", "#services");
  await expect(
    primaryNav.getByRole("link", { name: "Contact" }),
  ).toHaveAttribute("href", "/contact");
  const footerNav = page.getByRole("navigation", { name: "Footer navigation" });
  const footerLinks = [
    ["Services", "/#services"],
    ["How it works", "/#how-it-works"],
    ["Why NagarLink", "/#why-nagarlink"],
    ["About", "/#about"],
    ["For providers", "/#become-a-provider"],
    ["Contact", "/contact"],
  ] as const;
  for (const [name, href] of footerLinks) {
    await expect(footerNav.getByRole("link", { name })).toHaveAttribute(
      "href",
      href,
    );
  }

  await page.screenshot({
    path: test.info().outputPath("homepage-desktop.png"),
    fullPage: true,
  });
});

test("public internal links resolve without 4xx/5xx responses", async ({ page }) => {
  await page.goto("/");
  const links = await page.locator("a[href]").evaluateAll((anchors) =>
    Array.from(new Set(
      anchors
        .map((anchor) => (anchor as HTMLAnchorElement).href)
        .filter((href) => href.startsWith(window.location.origin))
        .map((href) => new URL(href).pathname),
    )),
  );

  for (const path of links) {
    const response = await page.request.get(path);
    expect(response.status(), `${path} returned ${response.status()}`).toBeLessThan(400);
  }
});

test("public page supports keyboard focus and reduced-motion preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toHaveCount(1);
  await expect(focused).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-scroll-behavior",
    "smooth",
  );
});

test("contact and foundation public pages load", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByText("Contact NagarLink")).toBeVisible();
  await expect(page.getByRole("link", { name: "About NagarLink" })).toHaveAttribute(
    "href",
    "/#about",
  );

  await page.goto("/foundation");
  await expect(page.locator("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("foundation dialog is usable and stays in the viewport", async ({ page }) => {
  await page.goto("/foundation");
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Foundation dialog" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Dialog field")).toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(1440);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(900);
  await page.screenshot({ path: test.info().outputPath("foundation-dialog.png") });
});

test("homepage has no broken images or uncaught browser errors", async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];
  const httpErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => {
    failedRequests.push(
      `${request.method()} ${request.url()} (${request.failure()?.errorText ?? "failed"})`,
    );
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      httpErrors.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto("/");
  const images = page.locator("img");
  for (let index = 0; index < (await images.count()); index += 1) {
    await images.nth(index).scrollIntoViewIfNeeded();
  }
  await page.waitForFunction(
    () => Array.from(document.images).every((image) => image.complete),
    null,
    { timeout: 15000 },
  );
  await page.locator("img").evaluateAll(async (images) => {
    await Promise.all(
      images.map((image) => {
        const img = image as HTMLImageElement;
        if (img.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      }),
    );
  });
  const brokenImages = await page.locator("img").evaluateAll((images) =>
    images
      .filter((image) => {
        const img = image as HTMLImageElement;
        return !img.complete || img.naturalWidth === 0;
      })
      .map(
        (image) =>
          (image as HTMLImageElement).currentSrc || image.getAttribute("src"),
      ),
  );

  expect(brokenImages, "broken image URLs").toEqual([]);
  expect(pageErrors, "uncaught page exceptions").toEqual([]);
  expect(consoleErrors, "browser console errors").toEqual([]);
  expect(httpErrors, "HTTP error responses").toEqual([]);
  expect(failedRequests, "failed browser requests").toEqual([]);
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`public pages fit ${viewport.name} viewport`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow, "homepage horizontal overflow").toBe(false);
    await page.screenshot({
      path: test.info().outputPath(`homepage-${viewport.name}.png`),
      fullPage: true,
    });

    if (viewport.width < 1024) {
      const menuButton = page.getByRole("button", { name: "Open navigation" });
      await expect(menuButton).toBeVisible();
      await menuButton.click();
      await page
        .getByRole("navigation", { name: "Mobile navigation" })
        .getByRole("link", { name: "Contact" })
        .click();
    } else {
      await page
        .getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: "Contact" })
        .click();
    }

    await expect(page).toHaveURL(/\/contact(?:$|\?)/);
    await expect(page.getByText("Contact NagarLink")).toBeVisible();
    const contactOverflow = await page.evaluate(() => ({
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth,
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
    }));
    const overflowElements = contactOverflow
      .hasOverflow
      ? await page.evaluate(() => {
          const viewportWidth = window.innerWidth;
          return Array.from(document.querySelectorAll("body *"))
            .map((element) => {
              const bounds = element.getBoundingClientRect();
              const className =
                typeof element.className === "string" ? element.className : "";
              return {
                tag: element.tagName.toLowerCase(),
                id: element.id,
                className: className.slice(0, 100),
                left: Math.round(bounds.left),
                right: Math.round(bounds.right),
              };
            })
            .filter((element) => element.right > viewportWidth + 1 || element.left < -1)
            .slice(0, 12);
        })
      : [];
    expect(
      contactOverflow.hasOverflow,
      `contact page horizontal overflow at ${contactOverflow.viewportWidth}px ` +
        `(document ${contactOverflow.documentWidth}px): ${JSON.stringify(overflowElements)}`,
    ).toBe(false);
    await page.waitForTimeout(700);
    const settledContactOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(settledContactOverflow, "contact page overflow after AOS animation").toBe(
      false,
    );
    await page.screenshot({
      path: test.info().outputPath(`contact-${viewport.name}.png`),
      fullPage: true,
    });
  });
}
