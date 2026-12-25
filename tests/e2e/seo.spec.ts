import { expect, test } from "@playwright/test";
import { routes } from "./routes";

test.skip(({ isMobile }) => isMobile, "Same HTML on every screen");

test("every page has its own title, description, canonical and working social picture", async ({ request }) => {
  const titles = new Map<string, string>(), descriptions = new Map<string, string>();
  await Promise.all(routes.map(async (route) => {
    const html = await (await request.get(route)).text();
    const pick = (re: RegExp) => html.match(re)?.[1] ?? "";
    const title = pick(/<title>([^<]+)/), description = pick(/<meta name="description" content="([^"]+)/);
    expect(title, `${route} title`).not.toBe("");
    expect(titles.get(title), `${route} shares its title`).toBeUndefined();
    expect(description.length, `${route} description`).toBeGreaterThan(50);
    expect(descriptions.get(description), `${route} shares its description`).toBeUndefined();
    titles.set(title, route); descriptions.set(description, route);
    expect(new URL(pick(/<link rel="canonical" href="([^"]+)/)).pathname, `${route} canonical`).toBe(route);
    const image = new URL(pick(/<meta property="og:image" content="([^"]+)/).replaceAll("&amp;", "&"));
    if (/^\/(products|industries|companies|brochure)\/./.test(route)) expect(image.pathname, `${route} has its own card`).toContain(`${route}/opengraph-image`);
    expect(description.length, `${route} description fits a search result`).toBeLessThan(165);
    const picture = await request.get(image.pathname + image.search);
    expect(picture.status(), `${route} social picture`).toBe(200);
    expect(picture.headers()["content-type"]).toContain("image/");
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) expect(() => JSON.parse(json), `${route} JSON-LD`).not.toThrow();
  }));
});

test("internal links all lead somewhere", async ({ request }) => {
  const seen = new Set<string>();
  await Promise.all(routes.map(async (route) => { for (const [, href] of (await (await request.get(route)).text()).matchAll(/href="(\/[^"#?]*)/g)) if (!href.startsWith("/_next")) seen.add(href); }));
  await Promise.all([...seen].map(async (href) => expect((await request.get(href)).status(), href).toBe(200)));
});

test("robots, sitemap, security headers and 404", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toMatch(process.env.NEXT_PUBLIC_SITE_LIVE === "true" ? /Allow: \// : /Disallow: \/\s/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const route of routes) expect(sitemap).toContain(`${route === "/" ? "" : route}</loc>`);
  expect(sitemap).not.toContain("/print");
  const headers = (await request.get("/")).headers();
  for (const name of ["content-security-policy", "x-content-type-options", "referrer-policy", "strict-transport-security"]) expect(headers[name], name).toBeTruthy();
  expect(headers["x-powered-by"]).toBeUndefined();
  expect((await request.get("/no-such-page")).status()).toBe(404);
});
