/**
 * Company-wide details. Everything here is DEMO content.
 * Replace the values, then set NEXT_PUBLIC_SITE_LIVE=true to allow indexing
 * and to remove the "sample" labels.
 */
export const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

export const site = {
  name: "Swarajya Industries",
  shortName: "Swarajya",
  devanagari: "स्वराज्य",
  tagline: "Colour, engineered.",
  description:
    "Masterbatch and pigments made in Maharashtra. Colour, black, white and additive masterbatch for packaging, automotive, pipe, textile and appliance makers.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  founded: 2010,
  contact: {
    salesEmail: "sales@swarajyaindustries.in",
    infoEmail: "info@swarajyaindustries.in",
    phone: "+91 712 234 5678",
    phoneHref: "tel:+917122345678",
    hours: "Monday to Saturday, 9:00 AM – 6:00 PM IST",
    address: {
      street: "Plot No. 14, MIDC Industrial Area",
      city: "Nagpur",
      region: "Maharashtra",
      postalCode: "440028",
      country: "IN",
      countryName: "India",
    },
  },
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
      { label: "Interactive brochure", href: "/brochure" },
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

/** Demo figures. Confirm each one before launch. */
export const stats = [
  { value: 500, suffix: "+", label: "shades matched" },
  { value: 50000, suffix: " MT", label: "annual capacity" },
  { value: 12, suffix: "", label: "compounding lines" },
  { value: 28, suffix: "", label: "states supplied" },
] as const;
