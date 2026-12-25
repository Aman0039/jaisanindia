import { masterbatches } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { DoseSum, DoseTable } from "./dose-live";
import { Note, Page, spec } from "./page";

export const DosePage = ({ folio }: PageProps) => <Page folio={folio} className="bg-paper-deep"><DoseSum /></Page>;

export function DoseReckoner({ folio }: PageProps) {
  return (
    <Page folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-4xl">Ready reckoner</h2>
        <p className="mt-3 max-w-[48ch] text-soft">Kilograms of masterbatch for each batch. <span className="bk-live-only">Press a figure to see it worked out on the page before.</span></p>
        <DoseTable />
        <div className="mt-auto pt-6">
          <h3 className="text-base">Where most parts start</h3>
          <dl className="mt-2 grid grid-cols-4 gap-6 max-[960px]:grid-cols-2">
            {masterbatches.map((p) => <div key={p.slug}><dt className="text-xs text-soft">{p.name.replace(" Masterbatch", "")}</dt><dd className="data mt-0.5 font-display text-xl">{spec(p.specs, "Typical dosage").value}</dd></div>)}
          </dl>
          <Note className="mt-4 pr-36"><Sample />The data sheet of your grade gives the figure for your part.</Note>
        </div>
      </div>
    </Page>
  );
}
