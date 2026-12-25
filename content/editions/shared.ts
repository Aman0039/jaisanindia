import type { BrochureSpread } from "../brochure";

export type EditionContent = {
  /** Company name, used in labels. */
  name: string;
  /** Title and description of the brochure's page on the site. */
  title: string;
  description: string;
  spreads: readonly BrochureSpread[];
};
