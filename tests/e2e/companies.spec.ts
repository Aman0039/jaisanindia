import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { address, companies, director } from "../../content/companies";
import { editions } from "../../content/editions";
import { pageCountOf } from "../../content/brochure";
import { routes } from "./routes";

const [jaisan, swarajya, parashar] = companies;
/** A press before the page has started does nothing, so it is repeated until the panel is there. */
const openPanel = async (page: Page, button: string, panel: string) => {
  await expect(async () => {
    await page.getByRole("button", { name: button }).click();
    await expect(page.getByRole("dialog", { name: panel })).toBeVisible({ timeout: 1000 });
  }).toPass();
  return page.getByRole("dialog", { name: panel });
};
const isPdf = async (file: string) => expect((await readFile(file)).subarray(0, 5).toString()).toBe("%PDF-");

test("no page shows a GST number, an old address or an unproven claim", async ({ request, isMobile }) => {
  test.skip(isMobile, "Same HTML on every screen");
  const banned = /GST|\b\d{2}[A-Z]{5}\d{4}[A-Z]\d?[A-Z]?\w|Nagpur(?! Orange)|ISO 9001|NABL|RoHS|50,000|Rajesh|since 2010|sales@swarajya/;
  await Promise.all([...routes, ...companies.map((c) => `${c.brochure.path}/print`)].map(async (route) => {
    const html = (await (await request.get(route)).text()).replace(/<script[\s\S]*?<\/script>/g, "");
    expect(html.match(banned)?.[0], route).toBeUndefined();
  }));
});

test("home introduces the three companies and each can be opened", async ({ page, isMobile }) => {
  await page.goto("/");
  const section = page.locator("#companies");
  await section.scrollIntoViewIfNeeded();
  for (const c of companies) {
    const door = section.locator(`[data-door="${c.id}"]`);
    if (!isMobile) await expect(async () => { await door.getByRole("button").click(); await expect(door.getByRole("button")).toHaveAttribute("aria-expanded", "true", { timeout: 500 }); }).toPass();
    await expect(door.getByRole("link", { name: `Open the brochure of ${c.name}` })).toHaveAttribute("href", c.brochure.path);
    await expect(door.getByRole("link", { name: c.phone })).toHaveAttribute("href", `tel:+${c.number}`);
    await expect(door.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", new RegExp(`^https://wa\\.me/${c.number}\\?text=`));
  }
});

test("the switcher goes to a company, whose logo and brochure the bar then carries", async ({ page }) => {
  await page.goto("/");
  const panel = await openPanel(page, "Choose a company", "The three companies");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.getByRole("button", { name: "Choose a company" })).toBeFocused();
  await openPanel(page, "Choose a company", "The three companies");
  await panel.getByRole("link", { name: /^Parashar/ }).click();
  await expect(page).toHaveURL(new RegExp(`${parashar.path}$`));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Parashar");
  await expect(page.getByRole("banner").getByRole("link", { name: /Parashar.*home/i })).toHaveAttribute("href", "/");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: `Download the ${parashar.name} brochure (PDF)` }).click()]);
  expect(download.suggestedFilename()).toBe(parashar.brochure.fileName);
});

test("elsewhere the download icon offers all three PDFs", async ({ page }) => {
  await page.goto("/products");
  for (const c of companies) {
    const panel = await openPanel(page, "Download a brochure (PDF)", "Choose a brochure to download");
    const [download] = await Promise.all([page.waitForEvent("download"), panel.getByRole("link", { name: c.name }).click()]);
    expect(download.suggestedFilename()).toBe(c.brochure.fileName);
    await isPdf(await download.path());
  }
});

test("contact shows working details for each company", async ({ page, request }) => {
  await page.goto("/contact");
  await expect(page.getByText(director.name).first()).toBeVisible();
  await expect(page.getByRole("main")).toContainText(address.postalCode);
  for (const c of companies) {
    const card = page.getByRole("article", { name: c.name });
    await expect(card.getByRole("link", { name: `Call ${c.name}` })).toHaveAttribute("href", `tel:+${c.number}`);
    await expect(card.getByRole("link", { name: `Email ${c.name}` })).toHaveAttribute("href", new RegExp(`^mailto:${c.email}`));
    const file = await request.get((await card.getByRole("link", { name: `Save contact of ${c.name}` }).getAttribute("href"))!);
    expect(file.headers()["content-type"]).toContain("text/vcard");
    expect(await file.text()).toContain(`:+${c.number}\r\n`);
  }
});

test("an enquiry is addressed to the company the visitor picked", async ({ page }) => {
  await page.goto(`/contact?company=${parashar.id}`);
  const form = page.getByRole("form", { name: "Enquiry" });
  // Set by the page's script, which can start late on a busy computer.
  await expect(form.getByRole("radio", { name: /Parashar/ })).toBeChecked({ timeout: 20_000 });
  await form.getByRole("radio", { name: /Swarajya/ }).check({ force: true });
  await form.getByLabel("Your name").fill("Test Person");
  await form.getByLabel("Work email").fill("test@example.com");
  await form.getByLabel("Message").fill("Which white suits thin film?");
  await form.getByRole("checkbox", { name: /Use these details/ }).click();
  await page.waitForTimeout(3200);
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Nothing has been sent yet." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Send by WhatsApp" })).toHaveAttribute("href", new RegExp(`^https://wa\\.me/${swarajya.number}\\?text=.*thin%20film`));
  await expect(page.getByRole("link", { name: "Send from my email" })).toHaveAttribute("href", new RegExp(`^mailto:${swarajya.email}\\?`));
});

for (const c of companies) {
  const { spreads } = editions[c.id], count = pageCountOf(spreads);
  test(`${c.name} brochure opens at a linked page, turns, and names the Director`, async ({ page }) => {
    await page.goto(`${c.brochure.path}#grades`);
    await expect(page.locator("#grades")).toBeInViewport({ ratio: 0.5 });
    await expect(page.locator(".bk-page")).toHaveCount(count);
    const status = page.getByRole("status").filter({ hasText: `of ${count}` });
    // Until the page's script has started this still says page 1, and the buttons do nothing.
    await expect(status).not.toHaveText(/Page 1 /, { timeout: 20_000 });
    await page.waitForTimeout(500);
    const before = await status.textContent();
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(status).not.toHaveText(before!);
    const book = page.locator(".bk-book");
    for (const detail of [director.name, c.phone, c.email]) expect(await book.textContent()).toContain(detail);
    await expect(book.locator(`a[href^="https://wa.me/${c.number}"]`).first()).toBeAttached();
  });
}

test("addresses of the first brochure and the company folder still lead somewhere", async ({ request, isMobile }) => {
  test.skip(isMobile, "Same answer on every screen");
  for (const [from, to] of [["/companies", "/#companies"], ["/companies/jaisan-india", jaisan.path], ["/brochure/print", "/brochure"], ["/swarajya-brochure.pdf", swarajya.brochure.pdf]]) {
    const answer = await request.get(from, { maxRedirects: 0 });
    expect([307, 308], from).toContain(answer.status());
    expect(answer.headers().location, from).toBe(to);
  }
  expect((await request.get("/companies/no-such-company")).status()).toBe(404);
  expect((await request.get("/brochure/no-such-company")).status()).toBe(404);
});

test("a sample asked for on a company's own pages goes to that company", async ({ page, isMobile }) => {
  test.skip(isMobile, "The same link sits inside the phone menu");
  for (const [from, c] of [[parashar.path, parashar], [swarajya.brochure.path, swarajya]] as const) {
    await page.goto(from);
    await expect(page.getByRole("banner").getByRole("link", { name: "Request a sample" })).toHaveAttribute("href", `/request-sample?company=${c.id}`);
  }
  await page.goto("/products");
  await expect(page.getByRole("banner").getByRole("link", { name: "Request a sample" })).toHaveAttribute("href", "/request-sample");
});

test("dragging a slider with a finger does not turn the page", async ({ browser, isMobile }) => {
  test.skip(isMobile, "Phones scroll through the pages");
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 1180, height: 820 } });
  const page = await context.newPage();
  await page.goto(`${parashar.brochure.path}#heat`);
  const slider = page.getByRole("slider", { name: "Melt temperature" }), status = page.getByRole("status").filter({ hasText: "of 28" });
  await page.waitForTimeout(1200);
  const before = await status.textContent(), box = (await slider.boundingBox())!, y = box.y + box.height / 2;
  const cdp = await context.newCDPSession(page), touch = (type: string, x?: number) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: x === undefined ? [] : [{ x, y }] });
  await touch("touchStart", box.x + box.width / 2);
  for (let i = 1; i <= 10; i++) await touch("touchMove", box.x + box.width * (0.5 - i * 0.045));
  await touch("touchEnd");
  await page.waitForTimeout(1200);
  expect(Number(await slider.inputValue())).toBeLessThan(200);
  expect(await status.textContent()).toBe(before);
  await context.close();
});
