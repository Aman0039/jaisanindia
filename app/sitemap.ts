import type { MetadataRoute } from "next";
import { companies } from "@/content/companies";
import { industries } from "@/content/industries";
import { products } from "@/content/products";
import { abs } from "@/lib/seo";

type Entry = MetadataRoute.Sitemap[number];

const page = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "monthly", image?: string): Entry => ({
  url: abs(path),
  changeFrequency,
  priority,
  ...(image && { images: [abs(image)] }),
});

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    page("/", 1),
    page("/products", 0.9),
    ...products.map((p) => page(`/products/${p.slug}`, 0.8, "monthly", p.image)),
    page("/industries", 0.8),
    ...industries.map((i) => page(`/industries/${i.slug}`, 0.7, "monthly", i.image)),
    page("/colour-studio", 0.8),
    page("/quality", 0.7),
    page("/brochure", 0.6),
    ...companies.map((c) => page(c.brochure.path, 0.6)),
    ...companies.filter((c) => c.path.startsWith("/companies/")).map((c) => page(c.path, 0.8)),
    page("/about", 0.6),
    page("/request-sample", 0.8),
    page("/contact", 0.7),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
  ];
}
