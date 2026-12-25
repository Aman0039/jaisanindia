import { shades } from "@/content/shades";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { AtlasPlane } from "./live/atlas-plane";
import { ShadePlate } from "./live/shade-plate";
import { Plate, SampleNote } from "./plate";
import { byHue, placeShades } from "./shade-maths";

const plane = placeShades();

export function AtlasMap({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <h2 className="px-12 pt-12 text-5xl">Every shade has an address.</h2>
      <AtlasPlane {...plane} />
    </Plate>
  );
}

export function AtlasShade({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <ShadePlate />
      <div className="bk-print-only px-12 pt-12">
        <h2 className="text-3xl">All {shades.length} shades, by hue</h2>
        <ul className="mt-5 columns-3 gap-6 text-[1.95cqw] leading-[1.15]">
          {byHue.map((s) => <li key={s.code} className="flex break-inside-avoid items-center gap-[1.4cqw] pb-[0.85cqw]"><span aria-hidden="true" className="size-[3.4cqw] shrink-0 rounded-full ring-1 ring-ink/20" style={{ backgroundColor: s.hex }} /><span><span className="block font-medium">{s.name}</span><span className="data block text-soft">{s.code}</span></span></li>)}
        </ul>
        <SampleNote className="mt-3 pr-16"><Sample>{"Sample library. "}</Sample>Printed colour is approximate: the moulded plaque is the standard.</SampleNote>
      </div>
    </Plate>
  );
}
