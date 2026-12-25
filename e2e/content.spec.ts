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

test("a practice test's light panes turn dark under the theme's light text", async ({
  context,
}) => {
  await context.route("https://www.udemy.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><title>Host</title>
        <style>
          .quiz-page-layout--container--a1 { background-color: white; }
          .ud-unstyled-list .question-navigation-item--item--b2 { background: white; }
          .answer-result-pane--answer-correct--c3 { background: honeydew; color: black; }
        </style>
        <div class="quiz-page-layout--container--a1">
          <ul class="ud-unstyled-list"><li class="question-navigation-item--item--b2">Question 1</li></ul>
          <div class="answer-result-pane--answer-correct--c3">Correct answer</div>
        </div>`,
    }),
  );

  const page = await context.newPage();
  await page.goto("https://www.udemy.com/course/some-course/learn/quiz/1/test");

  for (const pane of [
    ".quiz-page-layout--container--a1",
    ".question-navigation-item--item--b2",
  ]) {
    await expect(page.locator(pane)).toHaveCSS("background-color", "rgb(28, 29, 31)");
  }
  const answer = page.getByText("Correct answer");
  await expect(answer).toHaveCSS("background-color", "rgb(23, 53, 42)");
  await expect(answer).toHaveCSS("color", "rgb(230, 230, 236)");
});
