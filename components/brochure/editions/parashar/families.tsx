import Link from "next/link";
import { getProduct } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { mix } from "./dots";
import { Flakes } from "./live/flakes";
import { Glow } from "./live/glow";
import { Plate, SampleNote, Tab } from "./plate";

const organic = getProduct("organic-pigments")!, inorganic = getProduct("inorganic-pigments")!, effect = getProduct("effect-pigments")!, specialty = getProduct("specialty-pigments")!;
const spec = (p: typeof organic, label: string) => p.specs.find((s) => s.label === label)!.value;

/** Screen approximations of the listed pigments, by grade code. */
const hues: Record<string, string> = { "SP-15": "#0B4FA3", "SP-07": "#00795A", "SP-22": "#C2186B", "SM-101": "#98321F", "SM-313": "#C98A1E", "SM-29": "#2438B8" };
const STRENGTHS = [1, 0.7, 0.45, 0.25, 0.12];

export function Organic({ folio }: PageProps) {
  return <Chart folio={folio} product={organic} see="Look where they cross. Light passes through, so the colours add up. Organic pigments are transparent." clear />;
}
export function Inorganic({ folio }: PageProps) {
  return <Chart folio={folio} product={inorganic} see="Here the top disc hides the one below. Mineral pigments are opaque." />;
}

const DISCS = [{ x: 178, y: 150 }, { x: 422, y: 150 }, { x: 300, y: 300 }];

function Chart({ folio, product, see, clear = false }: { folio: number; product: typeof organic; see: string; clear?: boolean }) {
  return (
    <Plate folio={folio}>
      <svg viewBox="0 0 600 470" role="img" aria-label={`Three overlapping discs: ${product.grades.map((g) => g.name.toLowerCase()).join(", ")}`} preserveAspectRatio="xMidYMax slice" className="block min-h-0 w-full flex-1 max-[960px]:flex-none" style={{ isolation: "isolate" }}>
        {product.grades.map((g, i) => <circle key={g.code} cx={DISCS[i].x} cy={DISCS[i].y + 10} r="158" fill={clear ? mix("#FFFFFF", hues[g.code], 0.82) : hues[g.code]} style={clear ? { mixBlendMode: "multiply" } : undefined} />)}
      </svg>
      <div className="flex shrink-0 flex-col px-12 pt-5 pb-16">
        <p className="max-w-[44ch] text-sm leading-snug text-soft">{see}</p>
        <h2 className="mt-6 text-4xl">{product.name}</h2>
        <p className="mt-2 text-sm text-soft">{spec(product, "Chemistry")}. Heat stable {spec(product, "Heat stability").replace(/^Up/, "up")}. Light fastness {spec(product, "Light fastness")}.</p>
        <ul className="mt-5">
          {product.grades.map((g) => (
            <li key={g.code} className="grid grid-cols-[7fr_6fr] items-center border-t border-line py-2">
              <p className="text-sm leading-snug"><span className="font-medium">{g.name}</span> <span className="data text-soft">{g.code}</span></p>
              <span aria-hidden="true" className="flex justify-between">{STRENGTHS.map((s) => <span key={s} className="size-9 rounded-full" style={{ backgroundColor: mix("#FFFFFF", hues[g.code], s) }} />)}</span>
            </li>
          ))}
        </ul>
        <SampleNote className="mt-2"><Sample />Each row runs from full strength to a pale tint. Screen colours are approximate. <More product={product} /></SampleNote>
      </div>
    </Plate>
  );
}

const More = ({ product }: { product: typeof organic }) => <Link href={`/products/${product.slug}`} className="inline-block py-1 text-foreground underline underline-offset-4">See {product.name.toLowerCase()}</Link>;

export function Effect({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex min-h-0 flex-1 flex-col">
        <h2 className="text-5xl">Effect pigments are flakes, not grains.</h2>
        <p className="mt-4 max-w-[48ch] text-soft">Flakes of {spec(effect, "Base").toLowerCase().replace(/, (\w+)$/, " or $1")} lie at slightly different angles, {spec(effect, "Particle size")} across. Turn the part and a different set catches the light. <More product={effect} /></p>
        <Flakes grades={effect.grades} />
      </div>
    </Plate>
  );
}

export function Specialty({ folio }: PageProps) {
  return <Glow folio={folio} tab={<Tab folio={folio} />} grades={specialty.grades} more={<More product={specialty} />} heat={spec(specialty, "Heat stability")} />;
}
