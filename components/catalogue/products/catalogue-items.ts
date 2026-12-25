import { products, type Product } from "@/content/products";

/** Only what the index needs, so the full product data stays out of the client bundle. */
export type CatalogueItem = Pick<Product, "slug" | "name" | "kind" | "headline" | "summary" | "image" | "imageAlt" | "tone" | "polymers" | "processes">;

export const catalogueItems: CatalogueItem[] = products.map(({ slug, name, kind, headline, summary, image, imageAlt, tone, polymers, processes }) => ({
  slug, name, kind, headline, summary, image, imageAlt, tone, polymers, processes,
}));
