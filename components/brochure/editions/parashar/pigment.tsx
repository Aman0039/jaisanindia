import type { PageProps } from "../../pages/parts";
import { packed, dotPath } from "./dots";
import { Beam } from "./live/beam";
import { Clumps } from "./live/clumps";
import { Plate } from "./plate";

export function PigmentLight({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex min-h-0 flex-1 flex-col">
        <h2 className="text-4xl">A pigment keeps some light and hands the rest back.</h2>
        <p className="mt-4 max-w-[46ch] text-soft">White light holds every colour. What a grain of pigment sends back is the colour you see.</p>
        <Beam />
      </div>
    </Plate>
  );
}

/** 256 grains of the same size, gathered into 4, 16, 64 or 256 groups. The places are worked out here once. */
export const STAGES = [4, 16, 64, 256] as const;
const SIDE = 576;
const stages = STAGES.map((groups) => {
  const across = Math.sqrt(groups), cell = SIDE / across, seeds = packed(256 / groups, 8.4);
  return Array.from({ length: 256 }, (_, i) => {
    // Each grain stays in its own quarter from stage to stage, so clumps are seen to split.
    let col = 0, row = 0;
    for (let g = groups, rest = i, span = across / 2; g > 1; g /= 4, span /= 2) { const q = rest % 4; rest = (rest - q) / 4; col += (q % 2) * span; row += (q >> 1) * span; }
    const seed = seeds[Math.floor(i / groups)];
    return [Math.round((col + 0.5) * cell + seed.x), Math.round((row + 0.5) * cell + seed.y)] as const;
  });
});

export function PigmentGrain({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex min-h-0 flex-1 flex-col">
        <h2 className="text-5xl">Break it finer and it goes further.</h2>
        <p className="mt-4 text-soft">Powder clings in clumps. Heat and shear pull them apart, and the same weight of pigment colours more of the part.</p>
        <Clumps stages={stages} groups={STAGES} />
        <div className="bk-print-only mt-auto pt-8">
          <ol className="grid grid-cols-2 gap-x-10 gap-y-5">
            {stages.map((points, i) => (
              <li key={STAGES[i]}>
                <svg viewBox={`0 0 ${SIDE} ${SIDE}`} role="img" aria-label={`256 grains in ${STAGES[i]} groups`} className="w-[31cqw] overflow-visible"><path d={dotPath(points.map(([x, y]) => ({ x, y })))} stroke="var(--pr-crimson)" strokeWidth="17" strokeLinecap="round" /></svg>
                <p className="data mt-2 text-sm">{i === 3 ? "256 separate grains" : `${STAGES[i]} clumps`}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-soft">Every picture holds the same 256 grains.</p>
        </div>
      </div>
    </Plate>
  );
}
