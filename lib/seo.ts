import type { Metadata } from "next";
import { address, companies, leadCompany, type Company } from "@/content/companies";
import { isLive, site } from "@/content/site";

type PageSeo = { title: string; description: string; path: string; keywords?: string[]; index?: boolean; sharedCard?: boolean };

/** One place for titles, canonicals and social tags. Routes with their own opengraph-image file get that picture; the others pass `sharedCard`. Demo builds are never indexable. */
export function pageMeta({ title, description, path, keywords, index = true, sharedCard = false }: PageSeo): Metadata {
  return {
    title, description, keywords,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, locale: "en_IN", type: "website", ...(sharedCard && { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.name }] }) },
    twitter: { card: "summary_large_image", title, description },
    robots: isLive && index ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const abs = (path: string) => `${site.url}${path}`;

const postalAddress = { "@type": "PostalAddress", streetAddress: address.street, addressLocality: address.city, addressRegion: address.region, postalCode: address.postalCode, addressCountry: address.country };

/** One entry per company. The site does not claim that one company owns another. */
export const companyLd = (c: Company) => ({
  "@type": "Organization", "@id": abs(`/#${c.id}`),
  name: c.name, url: c.id === leadCompany.id ? site.url : abs(c.path), logo: abs(`/logos/${c.id}.png`), description: c.intro,
  email: c.email, telephone: c.phone, address: postalAddress,
  contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: c.phone, email: c.email, areaServed: "IN" },
});
export const organizationsLd = () => ({ "@context": "https://schema.org", "@graph": companies.map(companyLd) });

export const websiteLd = () => ({ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": abs(`/#${leadCompany.id}`) } });

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: abs(item.path) })),
});
