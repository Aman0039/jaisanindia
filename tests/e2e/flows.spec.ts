import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

/** The forms ask for a second press when they are sent within three seconds of opening. */
const settle = (page: Page) => page.waitForTimeout(3200);

test("sample request: checks each step, then says plainly that the demo sends nothing", async ({ page }) => {
  await page.goto("/request-sample?product=black-masterbatch");
  const form = page.getByRole("form", { name: "Sample request" });
  await expect(form.getByRole("radio", { name: "Black Masterbatch" })).toBeChecked();
  await form.getByRole("button", { name: "Continue" }).click();
  await expect(form.getByRole("heading", { level: 2 })).toBeFocused();

  await form.getByRole("button", { name: "Continue" }).click();
  await expect(form.getByText("Choose a polymer")).toBeVisible();
  await form.getByText("PE", { exact: true }).click();
  await form.getByRole("combobox", { name: "Process" }).click();
  await page.getByRole("option", { name: "Pipe extrusion" }).click();
  await form.getByLabel("What are you making?").fill("Drip pipe");
  await form.getByText("Trial only").click();
  await form.getByRole("button", { name: "Continue" }).click();

  await form.getByLabel("Your name").fill("Test Person");
  await form.getByLabel("Company").fill("Example Plastics");
  await form.getByLabel("Work email").fill("not-an-address");
  await form.getByLabel("Delivery city").fill("Pune");
  await form.getByLabel("Delivery country").fill("India");
  await form.getByRole("checkbox", { name: /Use these details/ }).click();
  await form.getByRole("button", { name: "Review request" }).click();
  await expect(form.getByText("Enter an email address like name@company.com")).toBeVisible();
  await form.getByLabel("Work email").fill("test@example.com");
  await form.getByRole("button", { name: "Review request" }).click();
  await expect(form.getByText("Drip pipe")).toBeVisible();
  await settle(page);
  await form.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Nothing was sent. This is a demo form." })).toBeFocused();
});

test("contact form: shows errors, then the demo answer", async ({ page }) => {
  await page.goto("/contact?topic=datasheet&product=white-masterbatch");
  const form = page.getByRole("form", { name: "Enquiry" });
  await expect(form.getByRole("radio", { name: "A data sheet" })).toBeChecked();
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByText("Enter your name")).toBeVisible();
  await form.getByLabel("Your name").fill("Test Person");
  await form.getByLabel("Work email").fill("test@example.com");
  await form.getByLabel("Message").fill("Please send the data sheet for SW-7000.");
  await form.getByRole("checkbox", { name: /Use these details/ }).click();
  await settle(page);
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Nothing was sent. This is a demo form." })).toBeVisible();
});

test("Colour Studio: search, match a hex value and carry shades into the request", async ({ page }) => {
  await page.goto("/colour-studio");
  await page.getByLabel("Search by name, code or hex").fill("Mains Blue");
  await expect(page.getByText("1 of 60 shades")).toBeVisible();
  await page.getByRole("button", { name: "Save Mains Blue to shortlist" }).click();
  await expect(page.getByRole("region", { name: "Shortlist" })).toContainText("1 of 8");
  await page.getByLabel("Hex value").fill("#C8102E");
  await expect(page.getByRole("group", { name: "Six nearest shades" }).getByRole("button").first()).toContainText("Kumkum");
  await page.goto("/request-sample");
  await expect(page.getByRole("form", { name: "Sample request" })).toContainText("Mains Blue");
});

test("choosing a shade recolours the site and survives a page change", async ({ page }) => {
  const pigment = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--pigment").trim());
  await page.goto("/");
  const before = await pigment();
  await page.locator('input[type="radio"]').nth(3).check({ force: true });
  await expect.poll(pigment).not.toBe(before);
  await page.waitForTimeout(800);
  const chosen = await pigment();
  await page.goto("/about");
  await expect.poll(pigment).toBe(chosen);
});

test("product filter narrows the list and keeps it in the address", async ({ page }) => {
  await page.goto("/products");
  // Repeated until the page has started and answers.
  await expect(async () => {
    await page.getByLabel("Polymer").selectOption("");
    await page.getByLabel("Polymer").selectOption("PVC");
    await expect(page.getByText("2 of 8 products")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page).toHaveURL(/polymer=pvc/i);
  await page.reload();
  await expect(page.getByText("2 of 8 products")).toBeVisible();
});

test("dosage calculator adds up", async ({ page }) => {
  await page.goto("/products/white-masterbatch");
  // 250 kg/h x 8 h x 75 shifts x 6%
  await expect(page.getByText("9,000 kg")).toBeVisible();
  await page.getByLabel("Total output of the machine").fill("100");
  await expect(page.getByText("3,600 kg")).toBeVisible();
});

test("header icon downloads the brochure", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Brochure" })).toHaveCount(0);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download the brochure (PDF)" }).click()]);
  expect(download.suggestedFilename()).toBe("Swarajya-Industries-Brochure.pdf");
  expect((await readFile(await download.path())).subarray(0, 5).toString()).toBe("%PDF-");
});

test("back to top appears after scrolling and returns to the top", async ({ page }) => {
  await page.goto("/products");
  const button = page.getByRole("button", { name: "Back to top" });
  await expect(button).toBeHidden();
  await page.evaluate(() => scrollTo({ top: 1800, behavior: "instant" }));
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);
  await expect(page.locator("#main")).toBeFocused();
  await expect(button).toBeHidden();
});

test("brochure opens at a linked page and moves on", async ({ page }) => {
  await page.goto("/brochure#grades");
  await expect(page.getByRole("heading", { name: "Masterbatch grades" })).toBeInViewport();
  const status = page.getByRole("status").filter({ hasText: "of 28" });
  await expect(status).toHaveText(/24/);
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(status).toHaveText(/2[56]/);
});

test("mobile menu opens, closes with Escape and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The menu button only exists on small screens");
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  await open.click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Quality" }).click();
  await expect(page).toHaveURL(/\/quality$/);
});
