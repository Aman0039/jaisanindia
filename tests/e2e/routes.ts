import { companies } from "../../content/companies";
import { industries } from "../../content/industries";
import { products } from "../../content/products";

export const routes = [
  "/", "/products", "/industries", "/colour-studio", "/brochure", "/quality", "/about", "/contact", "/request-sample", "/privacy", "/terms",
  ...companies.map((c) => c.brochure.path),
  ...companies.filter((c) => c.path.startsWith("/companies/")).map((c) => c.path),
  ...products.map((p) => `/products/${p.slug}`),
  ...industries.map((i) => `/industries/${i.slug}`),
];
