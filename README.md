# Swarajya Industries website

A marketing site for a masterbatch and pigment maker: product range, industries, Colour Studio, interactive brochure, sample requests and company pages. Built with Next.js (App Router), React, Tailwind CSS, GSAP, Motion and three.js.

**It currently runs on demo content.** Company details, figures, technical data, certificates and the testimonial are samples. Read [Going live](#going-live) before publishing.

The design and code rules are in [docs/DESIGN.md](docs/DESIGN.md).

## Commands

You need Node.js 22 or later.

| Command | What it does |
|---|---|
| `npm install` | Installs the dependencies |
| `npm run dev` | Starts the site at http://localhost:3000 and reloads on change |
| `npm run build` | Builds for production |
| `npm start` | Serves the production build |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Runs the browser tests against a site that is already running (build and start it first) |
| `npm run brochure:pdf` | Rebuilds the brochure PDF from the running site |

## Environment variables

Copy `.env.example` to `.env.local`, fill it in, then restart. The two `NEXT_PUBLIC_` values are fixed at build time, so rebuild after changing them.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address without a slash at the end. Used for canonical links, the sitemap and social images |
| `NEXT_PUBLIC_SITE_LIVE` | `true` allows search engines and removes the "sample content" labels. Any other value keeps the site closed to crawlers |
| `RESEND_API_KEY` | Key from [Resend](https://resend.com), which delivers the enquiry emails |
| `ENQUIRY_TO_EMAIL` | The mailbox that receives enquiries |
| `ENQUIRY_FROM_EMAIL` | The sender, on a domain verified in Resend |

If any of the three email variables is missing, the forms run in **demo mode**: they send nothing and tell the visitor so.

## Replacing the demo content

| File | What is in it |
|---|---|
| `content/site.ts` | Name, address, phone, email, hours, menu and headline figures |
| `content/products.ts` | Products, specifications and grades. Take the values from approved data sheets |
| `content/industries.ts` | Industry pages |
| `content/shades.ts` | The shade library for the Colour Studio |
| `content/process.ts` | The six production steps |
| `content/company.ts` | Certificates, testimonial, values and timeline |

Pages, the sitemap, structured data and social images all read from these files. A few passages of page copy sit beside their page: check `app/about`, `app/quality`, `app/privacy` and `app/terms` too.

## Images, icons and the brochure PDF

- **Pictures** in `public/renders` are generated: `npm run renders`. This is slow (minutes per picture) and needs a graphics card; add names after `--` to render only some
- **Brochure PDF**, with the site running: `npm run brochure:pdf`. Run it again whenever content changes. Without a public address it leaves out links to web pages, so set `SITE_URL=https://your-domain` once you have one
- **Icons and the Devanagari mark**, with the site running: `node lib/og/build-marks.mjs`
- **Social images** are drawn at build time by `lib/og/card.tsx`. Its fonts, with their licences, are in `lib/og/fonts`

## How the forms work

`/request-sample` and `/contact` share one schema (`lib/enquiry/schema.ts`), used in the browser and again on the server. The server action checks a hidden field and the time taken, limits each visitor to five emails in ten minutes, then sends through Resend with reply-to set to the visitor. Personal details are never logged or stored.

The limit is kept in memory. On serverless hosting each instance counts separately, so add a firewall rule or a shared store if the forms attract abuse.

## Going live

1. Replace the demo content and have the technical team approve the product figures.
2. Remove any certificate or testimonial you cannot prove.
3. Have a lawyer review `/privacy` and `/terms`.
4. Set the email variables, build, and send yourself a test from both forms.
5. Set `NEXT_PUBLIC_SITE_URL` to the real address and `NEXT_PUBLIC_SITE_LIVE=true`, then build.
6. Start that build and run `npm run brochure:pdf`, so the PDF gets working links and loses its sample labels. Then deploy.
7. Check that `/robots.txt` allows crawling, and submit `/sitemap.xml` in Google Search Console. It will note that the product pages have no price or review. That is expected for goods sold by quotation, and does no harm.

Use a host that runs Node.js, such as Vercel. A static export will not work, because the forms need a server. If you run the site behind your own proxy, the visitor limit uses the last address in `x-forwarded-for`, which is the one your nearest proxy adds. If there is more than one proxy in front of the site, set `CLIENT_IP_HEADER` to a header that the outer one overwrites, for example `cf-connecting-ip` on Cloudflare.
