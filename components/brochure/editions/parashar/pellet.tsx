import { getProduct } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { bell, dotPaths, hueAt, seeded, type Dot } from "./dots";
import { Dots, Plate, SampleNote } from "./plate";

/** One drawing across both pages: loose powder on the left edge, pellets on the right. Seven batches run side by side. */
const PAGE = 857, HEIGHT = 460, LANES = 7, CUT = 1250;
const lanes = Array.from({ length: LANES }, (_, i) => ({ hue: hueAt(i / (LANES - 1)), y: (i + 0.5) * (HEIGHT / LANES) }));
/** The rows squeeze together in the middle, where the melt leaves the die, and open again as strands. */
const throat = (x: number) => 1 - 0.62 * Math.exp(-(((x - 830) / 200) ** 2));

const random = seeded(82);
const powder: Dot[] = lanes.flatMap(({ hue, y }) => Array.from({ length: 235 }, (_, i) => {
  const x = (i / 235) * (CUT - 40) + bell(random) * 6, loose = Math.max(0, 1 - x / 620) ** 1.4;
  const strand = ((i % 3) - 1) * 12 * throat(x);
  return { x: x + bell(random) * loose * 40, y: HEIGHT / 2 + (y - HEIGHT / 2) * throat(x) + strand * (1 - loose) + bell(random) * loose * 52, r: loose > 0.02 ? Math.max(1.5, Math.round((3 + random() * 9 * loose + 2 * (1 - loose))) / 2) + 1 : 5, fill: hue };
}));
const pellets = lanes.flatMap(({ hue, y }) => Array.from({ length: 6 }, (_, i) => {
  const drift = Math.min(1, i / 3);
  return { x: CUT + 6 + i * 78 + bell(random) * 10 * drift, y: y + bell(random) * 9 * drift, turn: Math.round(bell(random) * 24 * drift), hue };
}));

function Line({ side }: { side: 0 | 1 }) {
  const from = side * PAGE, near = (x: number) => x > from - 60 && x < from + PAGE + 60;
  return (
    <svg viewBox={`${from} 0 ${PAGE} ${HEIGHT}`} role={side ? undefined : "img"} aria-hidden={side ? true : undefined} aria-label={side ? undefined : "Loose powder in seven colours gathers into strands, and the strands are cut into pellets"} className="my-auto block w-full shrink-0">
      <Dots paths={dotPaths(powder.filter((p) => near(p.x)))} />
      {pellets.filter((p) => near(p.x)).map((p, i) => <rect key={i} x={Math.round(p.x)} y={Math.round(p.y - 20)} width="60" height="38" rx="13" fill={p.hue} transform={`rotate(${p.turn} ${Math.round(p.x + 30)} ${Math.round(p.y)})`} />)}
    </svg>
  );
}

const steps = [
  { title: "Weigh", body: "Pigment and carrier resin, to the recipe." },
  { title: "Mix", body: "Until every spoonful is the same." },
  { title: "Melt and shear", body: "Twin screws pull the clumps apart and wrap each grain in resin." },
  { title: "Cool", body: "The melt leaves the die as strands and sets." },
  { title: "Cut", body: "A knife turns strands into pellets of an even size." },
];
const Steps = ({ from, to }: { from: number; to: number }) => (
  <ol start={from + 1} className="grid grid-flow-col auto-cols-fr max-[960px]:grid-flow-row gap-6 max-[960px]:gap-4">
    {steps.slice(from, to).map((s) => <li key={s.title} className="border-t-2 border-foreground pt-2"><h3 className="text-lg leading-tight">{s.title}</h3><p className="mt-1 text-sm leading-snug text-soft">{s.body}</p></li>)}
  </ol>
);

export function PelletLeft({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="h-[31cqw] shrink-0 px-12 pt-12 max-[960px]:h-auto max-[960px]:pb-6"><h2 className="text-5xl">Then heat, shear and a knife.</h2></div>
      <Line side={0} />
      <div className="px-12 pt-4 pb-16"><Steps from={0} to={3} /></div>
    </Plate>
  );
}

const colour = getProduct("colour-masterbatch")!;
export function PelletRight({ folio }: PageProps) {
  const spec = (label: string) => colour.specs.find((s) => s.label === label)!.value;
  return (
    <Plate folio={folio}>
      <div className="h-[31cqw] shrink-0 px-12 pt-12 max-[960px]:h-auto max-[960px]:pb-6">
        <p className="max-w-[34ch] text-xl leading-snug tracking-[-0.02em]">What comes out is masterbatch: a pellet that carries {spec("Pigment loading")} pigment, already dispersed. No dust, and easy to dose.</p>
      </div>
      <Line side={1} />
      <div className="px-12 pt-4 pb-16">
        <div className="grid grid-cols-[2fr_1fr] gap-6 max-[960px]:grid-cols-1">
          <Steps from={3} to={5} />
          <SampleNote className="self-end"><Sample>{"Sample data for colour masterbatch. "}</Sample>Pellets are <span className="whitespace-nowrap">{spec("Pellet size")}</span> long.</SampleNote>
        </div>
      </div>
    </Plate>
  );
}
