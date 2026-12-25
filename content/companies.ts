/**
 * The three group companies. Names, numbers, addresses and the Director come from the business card
 * and from the owner. The GST numbers on the card are left out on purpose: never add them here.
 */
export type CompanyId = "jaisan" | "swarajya" | "parashar";

export type Company = {
  id: CompanyId;
  /** Used in addresses: /companies/<slug> and /brochure/<slug>. */
  slug: string;
  name: string;
  /** The name in the logo is set on two lines: `short`, then `tail`. */
  short: string;
  tail: string;
  /** Where the company is introduced on this site. */
  path: string;
  phone: string;
  /** Digits with country code, for tel: and WhatsApp links. */
  number: string;
  email: string;
  /** Main colour of the company, and the text colour that is readable on it. */
  colour: string;
  onColour: string;
  /** What this company opens with. All three do the same work, so this is emphasis, never exclusivity. */
  line: string;
  intro: string;
  brochure: { path: string; pdf: string; fileName: string };
};

/** The file itself carries the download name: Vercel sends the file's own name, which wins over the link's. */
const brochure = (slug: string, name: string) => ({ path: `/brochure/${slug}`, pdf: `/brochures/${name}-Brochure.pdf`, fileName: `${name}-Brochure.pdf` });

export const companies: readonly Company[] = [
  {
    id: "jaisan", slug: "jaisan-india", name: "Jaisan India", short: "Jaisan", tail: "India", path: "/about",
    phone: "+91 98207 82131", number: "919820782131", email: "jaisanindia22@gmail.com",
    colour: "#FF5A0A", onColour: "#141210",
    line: "Three companies, one address for colour.",
    intro: "The lead company of the group. Start here if you are not sure who to ask.",
    brochure: brochure("jaisan-india", "Jaisan-India"),
  },
  {
    id: "swarajya", slug: "swarajya-industries", name: "Swarajya Industries", short: "Swarajya", tail: "Industries", path: "/companies/swarajya-industries",
    phone: "+91 98200 82131", number: "919820082131", email: "swarajya2003@gmail.com",
    colour: "#FF9A1F", onColour: "#141210",
    line: "Self-rule, pressed into a pellet.",
    intro: "Masterbatch and pigment, under a name that means self-rule.",
    brochure: brochure("swarajya-industries", "Swarajya-Industries"),
  },
  {
    id: "parashar", slug: "parashar-colour-chem", name: "Parashar Colour Chem Industries", short: "Parashar", tail: "Colour Chem Industries", path: "/companies/parashar-colour-chem",
    phone: "+91 93200 82131", number: "919320082131", email: "parasharind2006@gmail.com",
    colour: "#C4122F", onColour: "#FFFFFF",
    line: "Where powder becomes colour.",
    intro: "Pigment and masterbatch, told from the powder up.",
    brochure: brochure("parashar-colour-chem", "Parashar-Colour-Chem"),
  },
];

export const leadCompany = companies[0];
export const getCompany = (id: CompanyId) => companies.find((c) => c.id === id)!;
export const companyBySlug = (slug: string) => companies.find((c) => c.slug === slug);

export const director = { name: "Jai Santosh Pathak", role: "Director" } as const;

/** One works for all three. */
export const address = {
  street: "T53, Jai Matadi Compound, Kalher Bhiwandi Road, Kalher",
  city: "Bhiwandi",
  district: "Thane",
  postalCode: "421302",
  region: "Maharashtra",
  country: "IN",
  countryName: "India",
} as const;
export const addressLines = ["T53, Jai Matadi Compound", "Kalher Bhiwandi Road, Kalher", "Bhiwandi, Thane 421302", "Maharashtra, India"] as const;

export const telHref = (c: Company) => `tel:+${c.number}`;
export const mailHref = (c: Company, subject?: string) => `mailto:${c.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
export const whatsappHref = (c: Company, text = `Hello ${c.name}, I would like to ask about masterbatch and pigments.`) => `https://wa.me/${c.number}?text=${encodeURIComponent(text)}`;
export const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLines.join(", "))}`;
