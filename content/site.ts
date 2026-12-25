import { resolveSiteUrl } from "@/lib/site-url";
import { address, leadCompany, telHref } from "./companies";

/**
 * The website as a whole. It is led by Jaisan India; the three companies are in companies.ts.
 * Product, dosage and shade data are still samples: set NEXT_PUBLIC_SITE_LIVE=true only when they are approved.
 * That allows indexing and removes the "sample" labels.
 */
export const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

export const site = {
  name: leadCompany.name,
  shortName: leadCompany.short,
  tagline: "Colour, engineered.",
  /** The line on the business card. */
  motto: "Colour for a brighter tomorrow",
  description:
    "Jaisan India, Swarajya Industries and Parashar Colour Chem Industries make masterbatch and pigment for plastics in Bhiwandi, Maharashtra.",
  url: resolveSiteUrl({ configured: process.env.NEXT_PUBLIC_SITE_URL, onVercel: process.env.VERCEL, vercelDomain: process.env.VERCEL_PROJECT_PRODUCTION_URL }),
  contact: { email: leadCompany.email, phone: leadCompany.phone, phoneHref: telHref(leadCompany), address },
} as const;

export type NavItem = { label: string; href: string };

export const mainNav: NavItem[] = [
  { label: "Products", href: "/products" },
  { label: "Colour Studio", href: "/colour-studio" },
  { label: "Industries", href: "/industries" },
  { label: "Quality", href: "/quality" },
  { label: "About", href: "/about" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Explore",
    items: [
      { label: "All products", href: "/products" },
      { label: "Colour Studio", href: "/colour-studio" },
      { label: "Industries", href: "/industries" },
      { label: "Brochures", href: "/brochure" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", href: "/about" },
      { label: "Quality and process", href: "/quality" },
      { label: "Contact", href: "/contact" },
      { label: "Request a sample", href: "/request-sample" },
    ],
  },
];

export const legalNav: NavItem[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
