import { expect, test } from "./fixtures";

// The content script matches Udemy's lecture pages only. Pages are served from
// a route rather than the network, so the suite runs offline and the host page
// is the same every time.
const LECTURE = "https://www.udemy.com/course/some-course/learn/lecture/1";
const LANDING = "https://www.udemy.com/course/some-course/";

test("the content script darkens a lecture page and leaves others alone", async ({
  context,
}) => {
  await context.route("https://www.udemy.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><title>Host</title><div class="sidebar--content--abc12">Host page</div>',
    }),
  );

  const page = await context.newPage();
  await page.goto(LECTURE);
  await expect(page.locator("[data-udemy-dark-mode]")).toHaveCount(1);
  await expect(page.locator(".sidebar--content--abc12")).toHaveCSS(
    "background-color",
    "rgb(28, 29, 31)",
  );

  await page.goto(LANDING);
  await expect(page.getByText("Host page")).toBeVisible();
  await expect(page.locator("[data-udemy-dark-mode]")).toHaveCount(0);
});
