"use client";
import { cn } from "@/lib/utils";
import { sharedState } from "./shared-state";
import { Slider } from "./slider";

const BATCHES = [25, 50, 100, 250, 500, 1000], SHARES = [1, 2, 3, 4, 5], BAG = 25, MOST_BAGS = 8;
const [useMix, setMix] = sharedState({ batch: 500, share: 2 });
const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

function bagsText(kilos: number) {
  const bags = kilos / BAG;
  if (bags < 1) return `Less than one ${BAG} kg bag`;
  return `${Number.isInteger(bags) ? "" : "About "}${number.format(Math.round(bags * 10) / 10)} ${bags === 1 ? "bag" : "bags"} of ${BAG} kg`;
}

/** The sum on the page is also drawn on it: the band across the top is the chosen share of the page's height. */
export function DoseSum() {
  const { batch, share } = useMix();
  const kilos = (batch * share) / 100;
  return (
    <>
      <div aria-hidden="true" className="sw-reveal absolute inset-0 origin-top bg-[var(--ed-cover)]" style={{ transform: `scaleY(${share / 100})` }} />
      <div className="bk-pad relative flex flex-1 flex-col pt-24 max-[960px]:pt-32">
        <p className="text-sm text-soft">The band above covers {number.format(share)}% of this page.</p>
        <h2 className="mt-4 max-w-[12ch] text-5xl tracking-[-0.04em]">A small share does all the work.</h2>
        <div className="bk-live-only mt-8 grid grid-cols-2 gap-10 max-[960px]:grid-cols-1 max-[960px]:gap-5">
          <Slider label="Weight of your mix" value={batch} min={25} max={2000} step={25} text={`${number.format(batch)} kg`} onChange={(next) => setMix({ batch: next, share })} />
          <Slider label="Share of masterbatch" value={share} min={0.5} max={15} step={0.5} text={`${number.format(share)}%`} onChange={(next) => setMix({ batch, share: next })} />
        </div>
        <div aria-live="polite" className="mt-auto pt-8">
          <p className="data">For {number.format(batch)} kg of mix at {number.format(share)}%, add</p>
          <p className="data mt-6 font-display print:mt-12 text-[25cqw] print:text-[40cqw] leading-[0.8] tracking-[-0.055em]">{number.format(kilos)}<span className="ml-[0.12em] text-5xl tracking-[-0.02em]">kg</span></p>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <p className="text-lg">{bagsText(kilos)}</p>
            <Bags bags={kilos / BAG} />
          </div>
        </div>
      </div>
    </>
  );
}

function Bags({ bags }: { bags: number }) {
  return (
    <svg viewBox={`0 0 ${MOST_BAGS * 30} 38`} aria-hidden="true" className="w-[52%] max-[960px]:w-[72%]">
      {Array.from({ length: MOST_BAGS }, (_, i) => {
        const full = Math.min(1, Math.max(0, bags - i));
        return (
          <g key={i} transform={`translate(${i * 30 + 2} 1)`}>
            <path d="M2 7h22v28H2Z" fill="var(--ed-cover)" className="sw-reveal origin-bottom [transform-box:fill-box]" style={{ transform: `scaleY(${full})` }} />
            <path d="M4 1h18l2 6v26q0 2-2 2H4q-2 0-2-2V7ZM2 7h22" fill="none" stroke="var(--foreground)" strokeWidth="1.1" opacity={full ? 1 : 0.32} />
          </g>
        );
      })}
    </svg>
  );
}

export function DoseTable() {
  const mix = useMix();
  return (
    <table className="data mt-6 w-full table-fixed border-collapse text-center">
      <caption className="sr-only">Kilograms of masterbatch by weight of mix and share of masterbatch</caption>
      <thead>
        <tr className="text-sm">
          <th scope="col" className="w-[24%] pb-2 text-left font-normal text-soft">Mix</th>
          {SHARES.map((share) => <th key={share} scope="col" className="pb-2 font-medium text-[var(--ed-deep)]">{share}%</th>)}
        </tr>
      </thead>
      <tbody>
        {BATCHES.map((batch) => (
          <tr key={batch} className="border-t border-line">
            <th scope="row" className="text-left font-medium whitespace-nowrap">{number.format(batch)} kg</th>
            {SHARES.map((share) => {
              const on = mix.batch === batch && mix.share === share, kilos = number.format((batch * share) / 100);
              return (
                <td key={share} className="p-0">
                  <button type="button" aria-pressed={on} aria-label={`${kilos} kg, for ${number.format(batch)} kg at ${share}%`} onClick={() => setMix({ batch, share })} className={cn("w-full rounded-full py-[1.75cqw] print:py-[2.7cqw] font-display text-xl leading-none transition-colors duration-300 hover:bg-paper-deep max-[960px]:min-h-[2.75rem]", on && "bg-[var(--ed-cover)] hover:bg-[var(--ed-cover)]")}>{kilos}</button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
