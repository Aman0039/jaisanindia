import { getProduct } from "@/content/products";
import { ShadeCard } from "../live/shade-card";
import { ShadeWall } from "../live/shade-wall";
import { Sheet, type PageProps } from "./parts";

const colour = getProduct("colour-masterbatch")!;

export function ColourWall() {
  return <Sheet><ShadeWall /></Sheet>;
}

export function ColourText({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="bg-card">
      <div className="bk-pad flex flex-1 flex-col gap-6">
        <div>
          <h2 className="text-5xl tracking-[-0.04em]">{colour.headline}</h2>
          <p className="mt-5 max-w-[48ch] text-soft">{colour.description}</p>
        </div>
        <dl className="bk-print-only mt-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {colour.specs.slice(0, 4).map((s) => <div key={s.label} className="flex flex-col-reverse"><dt className="text-xs text-faint">{s.label}</dt><dd className="data text-lg leading-snug">{s.value}</dd></div>)}
          </div>
        </dl>
        <div className="mt-auto"><ShadeCard /></div>
      </div>
    </Sheet>
  );
}
