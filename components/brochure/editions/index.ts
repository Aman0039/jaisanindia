import type { CompanyId } from "@/content/companies";
import { jaisanPages } from "./jaisan";
import { parasharPages } from "./parashar";
import { swarajyaPages } from "./swarajya";
import type { EditionPages } from "./types";

export const editionPages: Record<CompanyId, EditionPages> = { jaisan: jaisanPages, swarajya: swarajyaPages, parashar: parasharPages };
