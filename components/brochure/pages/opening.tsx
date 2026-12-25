import { RenderImage } from "@/components/site/render-image";
import { SampleNote } from "@/components/site/sample-note";
import { brochureCopy, brochureSpreads, folioOfSpread } from "@/content/brochure";
import { timeline } from "@/content/company";
import { getProduct } from "@/content/products";
import { site, stats } from "@/content/site";
import { PAGE_IMAGE_SIZES, Sheet } from "./parts";

const colour = getProduct("colour-masterbatch")!;

export function InsideCover() {
  return (
    <Sheet className="bg-paper-deep">
      <RenderImage src={colour.image} alt={colour.imageAlt} tone={colour.tone} sizes={PAGE_IMAGE_SIZES} className="absolute inset-0 rounded-none" />
    </Sheet>
  );
}

export function Contents() {
  return (
    <Sheet folio={3}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-5xl tracking-[-0.04em]">{site.tagline}</h2>
        <nav aria-label="Brochure contents" className="mt-auto pt-10">
          <ol>
            {brochureSpreads.slice(2).map((item, i) => (
              <li key={item.id} className="border-t border-line">
                <a href={`#${item.id}`} className="group flex items-baseline justify-between gap-6 py-1.5 text-lg leading-snug max-[960px]:py-2">
                  <span className="transition-transform duration-500 ease-soft group-hover:translate-x-2">{item.title}</span>
                  <span className="data text-faint">{folioOfSpread(i + 2)}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </Sheet>
  );
}

export function AboutStatement() {
  const { title, body } = brochureCopy.about;
  const figures = stats.filter((s) => s.value !== 28 && s.value !== 500);
  return (
    <Sheet folio={4}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="max-w-[8ch] text-6xl leading-[0.92] tracking-[-0.045em]">{title}</h2>
        <p className="mt-10 max-w-[32ch] text-xl leading-snug">{body}</p>
        <dl className="mt-auto flex flex-wrap gap-x-14 gap-y-4 pt-12">
          {figures.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-sm text-soft">{s.label}</dt>
              <dd className="data font-display text-4xl leading-none tracking-[-0.03em]">{s.value.toLocaleString("en-IN")}{s.suffix}</dd>
            </div>
          ))}
        </dl>
        <SampleNote className="mt-4 text-xs">Sample figures, to be verified before launch</SampleNote>
      </div>
    </Sheet>
  );
}

export function AboutTimeline() {
  return (
    <Sheet folio={5} className="on-ink">
      <ol className="bk-pad flex flex-1 flex-col justify-between gap-6">
        {timeline.map((t, i) => (
          <li key={t.year} className="grid grid-cols-[5fr_7fr] items-start gap-6">
            <span className={`data font-display text-5xl leading-[0.8] tracking-[-0.04em] ${i === timeline.length - 1 ? "text-accent-text" : ""}`}>{t.year}</span>
            <div>
              <h3 className="text-lg leading-none">{t.title}</h3>
              <p className="mt-2 text-sm leading-normal text-soft">{t.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}
