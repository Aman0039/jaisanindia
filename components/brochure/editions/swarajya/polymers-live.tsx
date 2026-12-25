"use client";
import Link from "next/link";
import { products } from "@/content/products";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";
import { petal } from "./fan";
import { sharedState } from "./shared-state";

const polymers = [
  { code: "PP", name: "polypropylene", use: "caps, crates, raffia" },
  { code: "PE", name: "polyethylene", use: "film, pipe, tanks" },
  { code: "PET", name: "polyethylene terephthalate", use: "bottles, strapping" },
  { code: "ABS", name: "acrylonitrile butadiene styrene", use: "housings, trim" },
  { code: "PS", name: "polystyrene", use: "cups, trays" },
  { code: "PA", name: "polyamide", use: "engineering parts" },
  { code: "PVC", name: "polyvinyl chloride", use: "profile, conduit" },
];
const [usePolymer, setPolymer] = sharedState("PP");
const inWords = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/** Slides in from the page edge. */
const Petal = ({ on }: { on: boolean }) => <svg viewBox="0 -11 98 22" aria-hidden="true" className={cn("bk-live-only sw-reveal absolute top-1/2 -left-12 w-21 -translate-y-1/2", on ? "translate-x-0" : "-translate-x-full")}><path d={petal} fill="var(--ed-cover)" transform="rotate(90)" /></svg>;

export function PolymerList() {
  const picked = usePolymer();
  return (
    <div className="bk-pad flex flex-1 flex-col">
      <h2 className="text-2xl tracking-[-0.02em]"><span className="bk-live-only">What is in your hopper?</span><span className="bk-print-only">The polymers we work with</span></h2>
      <ul className="mt-4 flex flex-1 flex-col">
        {polymers.map((p) => {
          const on = p.code === picked;
          return (
            <li key={p.code} className="flex-1 border-t border-line">
              <button type="button" aria-pressed={on} onClick={() => setPolymer(p.code)} className="group relative flex h-full w-full items-center justify-between gap-6 text-left max-[960px]:py-2">
                <Petal on={on} />
                <span className={cn("sw-reveal block pt-[0.12em] font-display text-[11.4cqw] leading-none tracking-[-0.05em] print:translate-none!", on ? "translate-x-13" : "group-hover:translate-x-3")}>{p.code}</span>
                <span className="text-right text-sm leading-snug"><span className="font-display-italic block text-lg leading-tight">{p.name}</span><span className="text-soft">{p.use}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function PolymerRanges() {
  const picked = usePolymer(), polymer = polymers.find((p) => p.code === picked)!;
  const suits = products.filter((p) => p.polymers.includes(picked)).length;
  return (
    <div className="bk-pad flex flex-1 flex-col">
      <h2 className="bk-print-only text-4xl">Which range suits it</h2>
      <h2 aria-live="polite" className="bk-live-only min-h-[2.1em] text-4xl">{suits === products.length ? "All eight" : `${inWords[suits][0].toUpperCase()}${inWords[suits].slice(1)} of eight`} ranges are made for {polymer.name}.</h2>
      <ul className="bk-live-only mt-auto pt-6">
        {products.map((p) => {
          const on = p.polymers.includes(picked);
          return (
            <li key={p.slug} className="border-t border-line">
              <Link href={`/products/${p.slug}`} className="flex items-center gap-5 py-[1.45cqw] max-[960px]:py-2.5">
                <span aria-hidden="true" className="sw-reveal size-7 shrink-0 rounded-full ring-1 ring-ink/20" style={{ backgroundColor: p.tone, transform: `scale(${on ? 1 : 0.3})` }} />
                <span className={cn("sw-reveal flex flex-1 items-baseline justify-between gap-4", !on && "text-faint")}><span className="font-display text-2xl leading-tight tracking-[-0.02em]">{p.name}</span><span className="text-right text-xs">{on ? p.processes.slice(0, 2).join(", ") : "Ask us"}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
      <table className="bk-print-only mt-12 mb-auto w-full table-fixed text-sm">
        <caption className="sr-only">Ranges and the polymers they are made for</caption>
        <thead><tr><th scope="col" className="w-[37%] text-left"><span className="sr-only">Range</span></th>{polymers.map((p) => <th key={p.code} scope="col" className="data pb-4 text-xs font-medium">{p.code}</th>)}</tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.slug} className="border-t border-line">
              <th scope="row" className="py-[3cqw] text-left font-display text-lg leading-tight font-normal">{p.name}</th>
              {polymers.map(({ code }) => <td key={code} className="text-center">{p.polymers.includes(code) ? <><span aria-hidden="true" className="mx-auto block size-5 rounded-full ring-1 ring-ink/20" style={{ backgroundColor: p.tone }} /><span className="sr-only">Yes</span></> : <span className="sr-only">Ask us</span>}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 pr-36 text-xs leading-normal text-faint"><Sample />If your polymer is not matched, ask us: the carrier can often be changed.</p>
    </div>
  );
}
