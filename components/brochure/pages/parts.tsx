import { RenderImage } from "@/components/site/render-image";
import { cn } from "@/lib/utils";

/** Buttons inside pages scale with the page, but keep a full-size touch target on small screens. */
export const pageButton = "h-auto px-6 py-3 text-sm max-[960px]:min-h-[2.75rem]";

export const PAGE_IMAGE_SIZES = "(min-width: 960px) 50vw, 100vw";

/** Every page is told its printed number, so an edition can put it anywhere. */
export type PageProps = { folio: number };

/** One page of the brochure. `folio` prints the page number in the outer corner. */
export function Sheet({ folio, className, children }: { folio?: number; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("bk-sheet", className)}>
      {children}
      {folio && <p aria-hidden="true" className={cn("bk-folio data absolute bottom-6 text-xs text-faint", folio % 2 ? "right-12" : "left-12")}>{folio}</p>}
    </div>
  );
}

/** A picture that runs across the gutter: each page shows its own half. */
export function SpreadImage({ src, alt, tone, side, className }: { src: string; alt: string; tone: string; side: "left" | "right"; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ backgroundColor: tone }}>
      <RenderImage src={src} alt={side === "left" ? alt : ""} tone={tone} sizes="(min-width: 960px) 100vw, 200vw" className={cn("absolute inset-y-0 w-[200%] rounded-none", side === "left" ? "left-0" : "right-0")} />
    </div>
  );
}

export function GradeTable({ grades, caption, className }: { grades: readonly { code: string; name: string; use: string; dosage: string }[]; caption: string; className?: string }) {
  return (
    <table className={cn("w-full text-left text-sm", className)}>
      <caption className="sr-only">{caption}</caption>
      <thead className="text-faint">
        <tr><th scope="col" className="pb-2 font-normal">Grade</th><th scope="col" className="pb-2 font-normal">Made for</th><th scope="col" className="pb-2 text-right font-normal">Dosage</th></tr>
      </thead>
      <tbody>
        {grades.map((g) => (
          <tr key={g.code} className="border-t border-line align-baseline">
            <th scope="row" className="data py-2 pr-4 font-medium whitespace-nowrap">{g.code}</th>
            <td className="py-2 pr-4">{g.name}. <span className="text-soft">{g.use}</span></td>
            <td className="data py-2 text-right whitespace-nowrap">{g.dosage}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
