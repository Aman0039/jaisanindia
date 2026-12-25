import { brochureCopy } from "@/content/brochure";
import { Sheet } from "./parts";

/** Particles inside the pellet, placed on a sunflower spiral so they spread evenly. */
const particles = Array.from({ length: 170 }, (_, i) => {
  const angle = i * 2.39996, radius = 91 * Math.sqrt((i + 0.5) / 170);
  return { x: +(100 + Math.cos(angle) * radius).toFixed(2), y: +(100 + Math.sin(angle) * radius).toFixed(2), r: +(2.1 + ((i * 7) % 5) * 0.45).toFixed(2) };
});

export function MasterbatchExplained() {
  const { title, body, parts } = brochureCopy.masterbatch;
  return (
    <Sheet className="overflow-hidden">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="max-w-[12ch] text-5xl tracking-[-0.04em]">{title}</h2>
        <p className="mt-6 max-w-[50ch] text-soft">{body}</p>
        <div className="mt-auto flex justify-end pt-8">
          <svg viewBox="0 0 200 200" className="absolute -bottom-[12%] -left-[22%] w-[75%] max-[960px]:-bottom-[18vw] max-[960px]:left-[12%] max-[960px]:w-[76%]" role="img" aria-label="A pellet cut open: separate pigment particles, each surrounded by carrier resin">
            <circle cx="100" cy="100" r="98" fill="var(--paper-deep)" />
            {particles.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="var(--pigment)" />)}
            <circle cx="100" cy="100" r="98" fill="none" stroke="var(--ink)" strokeOpacity="0.25" strokeWidth="0.6" />
          </svg>
          <dl className="relative w-[40%] space-y-6 max-[960px]:mb-[56vw] max-[960px]:w-full">
            {parts.map((p, i) => (
              <div key={p.name}>
                <dt className="flex items-center gap-3 text-lg leading-tight font-medium"><span aria-hidden="true" className={`size-4 shrink-0 rounded-full ${i ? "bg-paper-deep ring-1 ring-line" : "bg-pigment"}`} />{p.name}</dt>
                <dd className="mt-2 text-sm leading-normal text-soft">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Sheet>
  );
}
