# Jaisan India group website

One site for three companies that make masterbatch and pigment in Bhiwandi, Maharashtra: Jaisan India (the lead company), Swarajya Industries and Parashar Colour Chem Industries. It has product and industry pages, a Colour Studio, a page and an interactive brochure for each company, contact cards and enquiry forms. Built with Next.js (App Router), React, Tailwind CSS, GSAP, Motion and three.js.

**Product, grade, dosage and shade data are still samples.** Read [Going live](#going-live) before letting search engines in.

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
| `npm run brochure:pdf` | Rebuilds the three brochure PDFs from the running site |
| `npm run renders` | Redraws the pictures. Slow, and needs a graphics card; add names after `--` to draw only some |
| `node scripts/build-logos.mjs` | Redraws the logos and icons |

## Environment variables

Copy `.env.example` to `.env.local`, fill it in, then restart. On Vercel, set them under Project settings, Environment Variables. The two `NEXT_PUBLIC_` values are fixed at build time, so rebuild after changing them.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address without a slash at the end. Leave it out on Vercel: the project's own domain is used, or else `https://jaisan.vercel.app` |
| `NEXT_PUBLIC_SITE_LIVE` | `true` allows search engines and removes the "sample data" labels. Any other value keeps the site closed to crawlers |
| `RESEND_API_KEY` | Key from [Resend](https://resend.com), which delivers the enquiry emails |
| `ENQUIRY_FROM_EMAIL` | The sender, on a domain verified in Resend |
| `ENQUIRY_TO_EMAIL` | Optional. Receives every enquiry instead of the company the visitor picked, for example while testing |

Without the key and the sender, the forms send nothing, tell the visitor so, and offer WhatsApp and email instead.

## Where things are

| File | What is in it |
|---|---|
| `content/companies.ts` | The three companies: names, phones, emails, colours. Also the Director and the shared address |
| `content/site.ts` | Site name, description and menus |
| `content/products.ts` | Products, specifications and grades. Take the values from approved data sheets |
| `content/shades.ts` | The shade library for the Colour Studio |
| `content/industries.ts`, `content/process.ts` | Industry pages and the six production steps |
| `content/brochure.ts` | Words shared by the three brochures |
| `content/editions/*.ts` | The openings of each brochure |
| `components/brochure/editions/*` | The pages of each brochure |
| `components/brand/*` | Logos |

GST numbers are left out of the site on purpose. No certificates, capacities, dates or testimonials appear, because none has been confirmed. Add them only with proof.

## The brochures

Each brochure has one set of pages shown in three ways: a book with turning pages on wide screens, a reader on phones, and a print layout at `/brochure/<company>/print` that becomes the PDF. After changing anything a brochure shows, build and start the site, run `npm run brochure:pdf` and commit `public/brochures`. Links inside the PDFs lead to `SITE_URL`, by default the Vercel address; set it once you have your own domain.

## How the forms work

`/request-sample` and `/contact` share one schema (`lib/enquiry/schema.ts`), used in the browser and again on the server. The server action checks a hidden field and the time taken, limits each visitor to five emails in ten minutes, then sends through Resend to the chosen company, with reply-to set to the visitor. Personal details are never logged or stored.

The limit is kept in memory. On serverless hosting each instance counts separately, so add a firewall rule or a shared store if the forms attract abuse.

## Going live

1. Have the technical team approve the data in `content/products.ts` and `content/shades.ts`.
2. Have a lawyer review `/privacy` and `/terms`.
3. Set the email variables, build, and send yourself a test from both forms.
4. Set `NEXT_PUBLIC_SITE_LIVE=true` (and `NEXT_PUBLIC_SITE_URL` if the address has changed), then build.
5. Start that build, run `npm run brochure:pdf` so the PDFs lose their sample labels, and commit them. Then deploy.
6. Check that `/robots.txt` allows crawling, and submit `/sitemap.xml` in Google Search Console.

Use a host that runs Node.js, such as Vercel. A static export will not work, because the forms need a server. If you run the site behind your own proxy, the visitor limit uses the last address in `x-forwarded-for`. If there is more than one proxy in front of the site, set `CLIENT_IP_HEADER` to a header that the outer one overwrites, for example `cf-connecting-ip` on Cloudflare.
