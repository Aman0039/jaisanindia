import { companies, type Company } from "@/content/companies";

const holds = (path: string, pathname: string) => pathname === path || pathname.startsWith(`${path}/`);

/** The company a page belongs to: its own page or its brochure. Other pages belong to all three. */
export const companyOfPage = (pathname: string): Company | undefined => companies.find((c) => holds(c.path, pathname) || holds(c.brochure.path, pathname));
