import { industries } from "../../content/industries";
import { products } from "../../content/products";

export const routes = [
  "/", "/products", "/industries", "/colour-studio", "/brochure", "/quality", "/about", "/contact", "/request-sample", "/privacy", "/terms",
  ...products.map((p) => `/products/${p.slug}`),
  ...industries.map((i) => `/industries/${i.slug}`),
];
