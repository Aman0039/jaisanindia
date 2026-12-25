import "@/components/brochure/brochure.css";
import "@/components/brochure/editions/jaisan/edition.css";
import "@/components/brochure/editions/parashar/edition.css";
import "@/components/brochure/editions/swarajya/edition.css";
import "./companies.css";
import { Mark } from "@/components/brand/mark";
import { Cover as JaisanCover } from "@/components/brochure/editions/jaisan/front";
import { Cover as ParasharCover } from "@/components/brochure/editions/parashar/covers";
import { Cover as SwarajyaCover } from "@/components/brochure/editions/swarajya/covers";
import type { Company, CompanyId } from "@/content/companies";
import { cn } from "@/lib/utils";

const covers: Record<CompanyId, () => React.ReactNode> = { jaisan: JaisanCover, swarajya: SwarajyaCover, parashar: ParasharCover };

/**
 * A brochure standing upright, turned a little so the spine shows. It wears the real cover of the edition, so it always matches the book it opens.
 * It turns to face you when the nearest `.group/book` is hovered or holds keyboard focus. Its width comes from `className`.
 */
export function StandingBook({ company, className }: { company: Company; className?: string }) {
  const Cover = covers[company.id];
  return (
    <span aria-hidden="true" className={cn("co-stand", className)}>
      <span className="co-shade" />
      <span className="co-book" data-edition={company.id}>
        <span className="co-pages" />
        <span className="co-spine"><Mark company={company.id} mono={company.id === "swarajya"} className="w-[62%]" /></span>
        <span className="co-cover"><Cover /></span>
      </span>
    </span>
  );
}
