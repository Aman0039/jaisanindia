import { Sheet, type PageProps } from "../../pages/parts";
import { bell, dotPath, seeded } from "./dots";
import { chapters } from "./plate";

const COLUMNS = 22, STEP = 40;
/** One row per part of the book: loose at the outer edge, in line by the time it reaches its title. */
const random = seeded(7);
const rows = chapters.map(() => Array.from({ length: COLUMNS }, (_, i) => {
  const order = i / (COLUMNS - 1), stray = (1 - order) ** 2.2;
  return { d: dotPath([{ x: (i + 0.5) * STEP + bell(random) * stray * 26, y: 30 + bell(random) * stray * 30 }]), width: Math.round(3 + 33 * order ** 1.3 * (1 - stray * random())) };
}));

export function ContentsDots({ folio }: PageProps) {
  return (
    <Sheet folio={folio}>
      <h2 className="px-12 pt-12 text-5xl">From red to violet, in {["ten", "eleven", "twelve", "thirteen"][chapters.length - 10]} parts.</h2>
      <div aria-hidden="true" className="pr-rows inset-x-0 grid" style={{ gridTemplateRows: `repeat(${chapters.length}, minmax(0, 1fr))` }}>
        {chapters.map((c, i) => (
          <svg key={c.id} viewBox={`0 0 ${COLUMNS * STEP} 60`} preserveAspectRatio="xMaxYMid meet" className="h-full w-full overflow-visible" fill="none" stroke={c.hue} strokeLinecap="round">
            {rows[i].map((dot, k) => <path key={k} d={dot.d} strokeWidth={dot.width} />)}
          </svg>
        ))}
      </div>
    </Sheet>
  );
}

export function ContentsList({ folio }: PageProps) {
  return (
    <Sheet folio={folio}>
      <h2 className="px-12 pt-12 text-5xl max-[960px]:pl-6">Contents</h2>
      <nav aria-label="Brochure contents" className="pr-rows inset-x-0">
        <ol className="grid h-full" style={{ gridTemplateRows: `repeat(${chapters.length}, minmax(0, 1fr))` }}>
          {chapters.map((c) => (
            <li key={c.id} className="relative">
              <a href={`#${c.id}`} className="group flex h-full items-center justify-between gap-6 !py-0 pr-12 pl-6 text-xl leading-none font-medium tracking-[-0.03em] outline-offset-[-3px]">
                <span className="transition-transform duration-500 ease-soft group-hover:translate-x-[1.5cqw]">{c.title}</span>
                <span className="data text-base font-normal tracking-normal">{c.page}</span>
              </a>
              <span aria-hidden="true" className="pr-tab" data-side="right" style={{ background: c.hue, top: "50%" }} />
            </li>
          ))}
        </ol>
      </nav>
    </Sheet>
  );
}
