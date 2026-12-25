import type { Metadata } from "next";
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

export const organizationLd = () => ({
  "@context": "https://schema.org", "@type": "Organization", "@id": abs("/#organization"),
  name: site.name, alternateName: site.devanagari, url: site.url, description: site.description, foundingDate: String(site.founded),
  email: site.contact.salesEmail, telephone: site.contact.phone,
  address: { "@type": "PostalAddress", streetAddress: site.contact.address.street, addressLocality: site.contact.address.city, addressRegion: site.contact.address.region, postalCode: site.contact.address.postalCode, addressCountry: site.contact.address.country },
});

export const websiteLd = () => ({ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": abs("/#organization") } });

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: abs(item.path) })),
});
