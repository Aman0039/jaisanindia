import type { CompanyId } from "../companies";
import { jaisan } from "./jaisan";
import { parashar } from "./parashar";
import { swarajya } from "./swarajya";
import type { EditionContent } from "./shared";

export const editions: Record<CompanyId, EditionContent> = { jaisan, swarajya, parashar };
