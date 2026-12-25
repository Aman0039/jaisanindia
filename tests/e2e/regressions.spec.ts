import { expect, test, type Page } from "@playwright/test";

/** Small things that broke once and are easy to break again without anyone noticing. */
const contactMessage = (page: Page) => page.getByRole("form", { name: "Enquiry" }).getByLabel("Message");

test("a data sheet link never replaces words the visitor typed", async ({ page }) => {
  await page.goto("/contact?topic=datasheet&product=black-masterbatch");
  await expect(contactMessage(page)).toHaveValue("Please send me the data sheet for Black Masterbatch.");
  await page.goto("/contact?topic=general");
  await expect(contactMessage(page)).toHaveValue("");
  await contactMessage(page).fill("My own question about pipe compound.");
  await page.goto("/contact?topic=datasheet&product=white-masterbatch");
  await expect(contactMessage(page)).toHaveValue("My own question about pipe compound.");
});

test("a product link always selects that product, and a reload keeps the visitor's choice", async ({ page }) => {
  const choice = (name: string) => page.getByRole("form", { name: "Sample request" }).getByRole("radio", { name });
  await page.goto("/request-sample?product=white-masterbatch");
  await expect(choice("White Masterbatch")).toBeChecked();
  await expect(page).toHaveURL(/\/request-sample$/);
  await choice("Black Masterbatch").check({ force: true });
  await page.reload();
  await expect(choice("Black Masterbatch")).toBeChecked();
  await page.goto("/request-sample?product=white-masterbatch");
  await expect(choice("White Masterbatch")).toBeChecked();
});

test("a long unbroken message with an emoji on the cut fits the page and still shows the result", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Enquiry" });
  await form.getByLabel("Your name").fill("Test Person");
  await form.getByLabel("Work email").fill("test@example.com");
  await contactMessage(page).fill(`${"a".repeat(1401)}${"\u{1F3A8}".repeat(120)}`);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await wide()).toBeLessThanOrEqual(0);
  await form.getByRole("checkbox", { name: /Use these details/ }).click();
  await page.waitForTimeout(3200);
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Nothing has been sent yet." })).toBeVisible();
  expect(await wide()).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Edit the details" }).click();
  await expect(page.getByRole("heading", { name: "Send a message" })).toBeFocused();
});

test("shades that left the library do not fill the shortlist", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("swarajya:shortlist", JSON.stringify(["OLD-1", "OLD-2", "SWJ-101", "SWJ-101", "OLD-3"])));
  await page.goto("/colour-studio");
  await expect(page.getByRole("region", { name: "Shortlist" })).toContainText("1 of 8");
});

test("closing a shade returns focus to where it was opened", async ({ page }) => {
  await page.goto("/colour-studio");
  await page.getByText("All 60 shades as a table").click();
  const link = page.getByRole("region", { name: "Shade table" }).getByRole("link", { name: "Verdigris" });
  await link.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(link).toBeFocused();
  await page.goto("/colour-studio?shade=SWJ-104");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-shade="SWJ-104"]')).toBeFocused();
});

test("closing the brochure contents returns focus to its button", async ({ page }) => {
  await page.goto("/brochure/jaisan-india");
  const button = page.getByRole("button", { name: "Contents", exact: true });
  await button.press("Enter");
  await expect(page.getByRole("dialog", { name: "Contents" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
});

test("contents jumps to the right page, near or far", async ({ page }) => {
  await page.goto("/brochure/jaisan-india");
  for (const [title, id] of [["Every grade", "grades"], ["Pigments", "pigments"]]) {
    await page.getByRole("button", { name: "Contents", exact: true }).click();
    await page.getByRole("dialog", { name: "Contents" }).getByRole("button", { name: new RegExp(`^${title}`) }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 0.5 });
  }
});

test("turning a tablet keeps the brochure's place", async ({ page, isMobile }) => {
  test.skip(isMobile, "Sets its own screen sizes");
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/brochure/jaisan-india#pigments");
  const status = page.getByRole("status").filter({ hasText: "of 28" });
  await expect(status).toContainText("Pigments");
  await page.waitForTimeout(600);
  await page.keyboard.press("ArrowRight");
  await expect(status).not.toContainText("Pigments");
  const title = (await status.textContent())!.split(": ")[1];
  await page.waitForTimeout(1200);
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.waitForTimeout(800);
  await expect(status).toContainText(title);
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.waitForTimeout(800);
  await expect(status).toContainText(title);
});

test("keyboard focus is never hidden under the shortlist tray", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The tray is tallest on small screens");
  await page.addInitScript(() => localStorage.setItem("swarajya:shortlist", JSON.stringify(["SWJ-101", "SWJ-102", "SWJ-103"])));
  await page.goto("/colour-studio");
  const tray = page.getByRole("region", { name: "Shortlist" });
  await expect(tray).toBeVisible();
  await page.waitForTimeout(700);
  await page.getByLabel("Hex value").focus();
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press("Tab");
    const covered = await page.evaluate(() => {
      const el = document.activeElement!, bar = document.querySelector("[data-shortlist-tray]")!;
      return !bar.contains(el) && el.getBoundingClientRect().top >= bar.getBoundingClientRect().top ? el.textContent : null;
    });
    expect(covered, `stop ${i + 1}`).toBeNull();
  }
});
