import { companies, leadCompany, type CompanyId } from "@/content/companies";
import { allPolymers, products } from "@/content/products";

/** Choices shared by the forms, the schema and the email. */
export const ADVISE = "advise";
export const productOptions = [...products.map((p) => ({ value: p.slug, label: p.name, tone: p.tone })), { value: ADVISE, label: "Not sure, please advise", tone: null }];
export const productName = (slug: string) => productOptions.find((p) => p.value === slug)?.label ?? "";

/** Who the enquiry is for. The browser only ever names a company; the server looks up its address. */
export const companyOptions = companies.map((c) => ({ value: c.id, label: c.name }));
/** Reads ?company=, which may hold the id or the slug. */
export const companyFromLink = (value: string): CompanyId | "" => companies.find((c) => c.id === value || c.slug === value)?.id ?? "";
export const DEFAULT_COMPANY: CompanyId = leadCompany.id;

export const NOT_SURE = "Other or not sure";
export const polymerOptions = [...allPolymers, NOT_SURE];
export const processOptions = [...new Set(products.flatMap((p) => p.processes)), NOT_SURE];
export const quantityOptions = ["Trial only", "Under 100 kg", "100 to 500 kg", "500 kg to 5 tonnes", "Over 5 tonnes", "Not sure yet"];

export const topicOptions = [
  { value: "general", label: "A general question" },
  { value: "datasheet", label: "A data sheet" },
  { value: "colour-match", label: "Matching a colour" },
  { value: "order", label: "Price or an order" },
  { value: "technical", label: "Help on the line" },
];
export const topicLabel = (value: string) => topicOptions.find((t) => t.value === value)?.label ?? "";

/** Same as SHORTLIST_LIMIT, which lives in a client module the server cannot read. */
export const MAX_SHADES = 8;
