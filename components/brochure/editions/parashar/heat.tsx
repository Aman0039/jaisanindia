import { MINERAL_SAFE } from "@/content/brochure";
import { getProduct, products, type Product } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { mix } from "./dots";
import { HeatChart, type HeatRow } from "./live/heat-chart";
import { Plate, SampleNote } from "./plate";

const numbers = (text: string) => (text.match(/\d+(\.\d+)?/g) ?? []).map(Number);
const listed = (p: Product, label: string) => p.specs.find((s) => s.label === label)?.value;

const heatRows: HeatRow[] = products.map((p) => {
  const value = listed(p, "Heat stability")!, found = numbers(value);
  return { name: p.name, tone: p.tone, value: value.replace("Up", "up"), low: value.includes("MMO") ? MINERAL_SAFE : found[0], high: found.at(-1)! };
});

export function HeatPage({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-5xl">How hot is your melt?</h2>
        <HeatChart rows={heatRows} />
      </div>
    </Plate>
  );
}

const lightRows = products.filter((p) => listed(p, "Light fastness")).map((p) => { const found = numbers(listed(p, "Light fastness")!.split("(")[0]); return { name: p.name, tone: p.tone, low: found[0], high: found.at(-1)! }; });
const notListed = products.filter((p) => !listed(p, "Light fastness")).map((p) => p.name.toLowerCase());
const finest = numbers(listed(getProduct("black-masterbatch")!, "Particle size")!)[0], largest = numbers(listed(getProduct("effect-pigments")!, "Particle size")!)[1];
/** How many times wider the largest flake is than the finest grain. With the grain drawn one millimetre wide, that is the flake in millimetres. */
const metres = Math.round((largest * 1000) / finest / 1000);

export function LightPage({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-5xl">How long in the sun?</h2>
        <p className="mt-4 max-w-[50ch] text-soft">The Blue Wool scale rates light fastness from 1 to 8. Each step takes roughly twice as long to fade as the one before.</p>
        <table className="mt-6 w-full table-fixed text-sm">
          <caption className="sr-only">Listed light fastness on the Blue Wool scale</caption>
          <colgroup><col className="w-[34%]" /></colgroup>
          <thead><tr><th scope="col" className="pb-3 text-left font-normal text-soft">Blue Wool</th>{Array.from({ length: 8 }, (_, i) => <th key={i} scope="col" className="data pb-3 font-normal"><span aria-hidden="true" className="mx-auto mb-1.5 block size-9 rounded-full" style={{ backgroundColor: mix("#FFFFFF", "#1B3F9C", 0.08 + 0.92 * (i / 7) ** 1.1) }} />{i + 1}</th>)}</tr></thead>
          <tbody>
            {lightRows.map((r) => (
              <tr key={r.name} className="border-t border-line">
                <th scope="row" className="py-2 text-left leading-tight font-medium">{r.name}</th>
                {Array.from({ length: 8 }, (_, i) => { const on = i + 1 >= r.low && i + 1 <= r.high; return <td key={i} className="py-2"><span aria-hidden="true" className={on ? "mx-auto block size-9 rounded-full ring-1 ring-ink/20" : "mx-auto block size-1.5 rounded-full bg-ink/25"} style={on ? { backgroundColor: r.tone } : undefined} /><span className="sr-only">{on ? "Listed" : ""}</span></td>; })}
              </tr>
            ))}
          </tbody>
        </table>
        <SampleNote className="mt-3"><Sample />Ask us about {notListed.slice(0, -1).join(", ")} and {notListed.at(-1)}.</SampleNote>
      <div className="mt-auto border-t-2 border-foreground pt-5">
          <span aria-hidden="true" className="block size-[1mm] rounded-full bg-foreground" />
          <p className="mt-4 text-lg leading-snug">If that speck, one millimetre wide, were our finest grain of carbon black, our largest effect flake would be {metres}{"\u00a0"}metres across.</p>
          <SampleNote className="mt-2">The two sizes: {finest} nm and {largest} µm.</SampleNote>
        </div>
      </div>
    </Plate>
  );
}
