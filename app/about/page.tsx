import { Closing } from "@/components/company/closing";
import { NameMeaning } from "@/components/company/name-meaning";
import { Timeline } from "@/components/company/timeline";
import { PageHero } from "@/components/site/page-hero";
import { RenderImage } from "@/components/site/render-image";
import { Reveal } from "@/components/site/reveal";
import { SampleNote } from "@/components/site/sample-note";
import { values } from "@/content/company";
import { getProduct } from "@/content/products";
import { site, stats } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About the company and its name",
  description: "Swarajya Industries has made masterbatch and pigments in Nagpur, Maharashtra since 2010. Read what the name means and how the company grew.",
  path: "/about",
  keywords: ["masterbatch company Maharashtra", "masterbatch manufacturer Nagpur"],
});

export default function AboutPage() {
  const colour = getProduct("colour-masterbatch")!, mineral = getProduct("inorganic-pigments")!;
  return (
    <>
      <PageHero title="We make colour, and we answer for it." intro={`Masterbatch and pigments, formulated and compounded in ${site.contact.address.city} since ${site.founded}.`} crumbs={[{ name: "About", path: "/about" }]} />
      <RenderImage src={colour.image} alt={colour.imageAlt} tone={colour.tone} sizes="100vw" eager className="h-[56svh] rounded-none md:h-[78svh]" />

      <section className="section shell grid gap-x-8 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="display-md">Colour is a small part of a product, and the first thing anyone sees.</h2>
          <div className="mt-8 grid gap-5 text-lg text-soft md:max-w-[58ch]">
            <p>A few pellets in every hundred decide whether a cap matches its bottle, whether a pipe lasts outdoors, and whether a film hides what is behind it. We make those pellets.</p>
            <p>Our customers mould, blow, spin and extrude for packaging, cars, farms, pipelines, fibre and appliances. They come to us with a chip, a number or a finished part. We turn it into a recipe their machines can run, then make that recipe again, the same way, for as long as they need it.</p>
          </div>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-1">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse border-t border-line pt-4 lg:flex-row lg:items-baseline lg:justify-between lg:gap-6">
                <dt className="text-soft">{s.label}</dt>
                <dd className="display-md data whitespace-nowrap">{s.value.toLocaleString("en-IN")}{s.suffix}</dd>
              </div>
            ))}
          </dl>
          <SampleNote className="mt-6">Sample figures, to be verified before launch</SampleNote>
        </div>
      </section>

      <NameMeaning />

      <section aria-labelledby="values-title" className="section shell grid gap-x-8 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5"><div className="lg:sticky lg:top-28">
          <RenderImage src={mineral.image} alt={mineral.imageAlt} tone={mineral.tone} sizes="(min-width: 1024px) 64vw, 100vw" className="aspect-[4/3] lg:aspect-[4/5]" /></div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="values-title" className="display-lg">What we hold to</h2>
          <Reveal stagger as="ul" className="mt-12 lg:mt-20">
            {values.map((v) => (
              <li key={v.title} className="border-t border-line py-9 lg:py-12">
                <h3 className="display-md">{v.title}</h3>
                <p className="mt-4 max-w-[48ch] text-lg text-soft">{v.body}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="timeline-title" className="on-ink pt-20 pb-20 lg:pt-32 lg:pb-0">
        <div className="shell">
          <h2 id="timeline-title" className="display-md mb-12 max-w-[16ch] lg:mb-0">From one line to twelve</h2>
          <Timeline />
          <SampleNote className="pt-4 lg:pb-12">Sample dates and events, to be verified before launch</SampleNote>
        </div>
      </section>

      <Closing title="Send us a colour." body="A chip, a number or a finished part is enough to start. We match it in the polymer you run." />
    </>
  );
}
