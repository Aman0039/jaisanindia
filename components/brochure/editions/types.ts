import type { ReactNode } from "react";
import type { PageProps } from "../pages/parts";

export type EditionPages = {
  /** Every page in reading order. There are (openings - 1) x 2 of them; openings are listed in content/editions. */
  pages: ((props: PageProps) => ReactNode)[];
  /** The PDF opens on a full A4 landscape sheet. It fills a two-column grid, so use `col-span-2 h-full`. */
  printFront: ReactNode;
  /** The PDF's last sheet: the back cover and its facing page, as two `.bk-page` boxes. */
  printBack: ReactNode;
};
