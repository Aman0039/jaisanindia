import Link from "next/link";
import { Button } from "@/components/ui/button";
import { brochureCopy } from "@/content/brochure";
import { getProduct } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import { PolymerTable } from "../live/polymer-table";
import { pageButton, Sheet, type PageProps } from "./parts";

const additive = getProduct("additive-masterbatch")!;

export function AdditiveNeeds({ folio }: PageProps) {
  const { title, needs } = brochureCopy.additives;
  return (
    <Sheet folio={folio} className="on-pigment">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="max-w-[11ch] text-6xl leading-[0.93] tracking-[-0.045em]">{title}</h2>
        <ul className="mt-auto pt-4">
          {needs.map((need) => {
            const grade = additive.grades.find((g) => g.code === need.grade)!;
            return (
              <li key={need.grade} className="grid grid-cols-[6fr_5fr] items-baseline gap-6 border-t border-line py-2.5">
                <span className="text-lg leading-snug">{need.problem}</span>
                <span className="text-sm leading-snug"><strong className="font-medium">{grade.name}</strong><br /><span className="data">{grade.code}, {grade.dosage}</span></span>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild variant="outline" className={pageButton}><Link href={`/products/${additive.slug}`}>See additive masterbatch</Link></Button>
          <p className="text-xs"><Sample />Dosage depends on gauge and climate.</p>
        </div>
      </div>
    </Sheet>
  );
}

export function Polymers({ folio }: PageProps) {
  const { title, body } = brochureCopy.polymers;
  return (
    <Sheet folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-4xl">{title}</h2>
        <p className="bk-live-only mt-3 text-soft">{body}</p>
        <PolymerTable />
      </div>
    </Sheet>
  );
}
