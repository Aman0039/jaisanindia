import { toneVars } from "@/components/catalogue/tone";
import { Closing } from "@/components/company/closing";
import { Flame } from "@/components/company/flame";
import { GroupList } from "@/components/company/group-list";
import { Breadcrumbs } from "@/components/site/page-hero";
import { RenderImage } from "@/components/site/render-image";
import { Reveal } from "@/components/site/reveal";
import { addressLines, director, leadCompany, mapHref } from "@/content/companies";
import { values } from "@/content/company";
import { getProduct } from "@/content/products";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About the group and its three companies",
  description: "Jaisan India leads a group of three companies that make masterbatch and pigment at one address in Bhiwandi, Maharashtra.",
  path: "/about",
  keywords: ["masterbatch company Maharashtra", "masterbatch manufacturer Bhiwandi"],
});

export default function AboutPage() {
  const mineral = getProduct("inorganic-pigments")!;
  return (
    <>
      <header className="on-ink relative isolate overflow-hidden">
        {/* The tone of the picture is the ink itself, so its edge does not show. */}
        <RenderImage src="/renders/group-petals.webp" alt="Three petal-shaped drifts of pellets, amber, orange and flame red, meeting at one point" tone="#141210" sizes="(min-width: 1024px) 80vw, 130vw" eager className="aspect-[4/3] rounded-none bg-ink max-lg:mt-10 max-lg:-mr-[14%] max-lg:-ml-[16%] lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:aspect-auto lg:w-[72%] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]" imgClassName="lg:object-[50%_60%]" />
        <div className="shell relative flex flex-col justify-between gap-8 pb-14 max-lg:-mt-10 lg:min-h-svh lg:pt-[calc(var(--header-h)+2rem)] lg:pb-16">
          <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
          <div>
            <h1 className="display-lg max-w-[9ch]">{leadCompany.line}</h1>
            <p className="lede mt-8 max-w-[36ch]">Jaisan India leads the group. Swarajya Industries and Parashar Colour Chem Industries work beside it in Bhiwandi. All three make masterbatch and pigment.</p>
          </div>
        </div>
      </header>

      <section aria-labelledby="work-title" className="section shell grid gap-x-8 gap-y-8 lg:grid-cols-12">
        <h2 id="work-title" className="display-lg lg:col-span-8">Colour is a small part of a product, and the first thing anyone sees.</h2>
        <div className="grid gap-5 text-lg text-soft md:max-w-[58ch] lg:col-span-5 lg:col-start-8 lg:mt-10">
          <p>A few pellets in every hundred decide whether a cap matches its bottle, whether a pipe lasts outdoors, and whether a film hides what is behind it. We make those pellets, and the pigment that goes into them.</p>
          <p>Bring a chip, a number or a finished part. We turn it into a recipe your machines can run, then make that recipe again, the same way, when you come back for more.</p>
        </div>
      </section>

      <section aria-labelledby="group-title" className="pb-[clamp(5rem,11vw,10rem)]">
        <div className="shell">
          <h2 id="group-title" className="display-md mb-10 max-w-[20ch] lg:mb-16">Any of the three can help you.</h2>
          <GroupList />
        </div>
      </section>

      <section className="on-pigment relative isolate overflow-hidden" style={toneVars(leadCompany.colour)}>
        <Flame className="absolute inset-x-0 bottom-0 -z-10 text-[#ff8a1c]" />
        <p className="shell flex min-h-[44svh] items-center py-16 font-display text-[clamp(3.25rem,7vw,7rem)] leading-[0.95] tracking-[-0.045em] lg:min-h-[74svh]">{site.motto}</p>
      </section>

      <section aria-label="Director and address" className="bg-paper-deep">
        <div className="shell grid gap-x-8 gap-y-16 py-[clamp(4.5rem,9vw,8rem)] lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 className="display-lg max-w-[9ch] lg:text-[clamp(5rem,8.6vw,8.5rem)]">{director.name}</h2>
            <p className="mt-6 text-xl md:text-2xl">{director.role}</p>
          </div>
          <div className="lg:col-span-4 lg:pb-1.5">
            <h2 className="text-soft">Where to find us</h2>
            <address className="display-sm mt-3 not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="link-draw mt-6 inline-block font-medium">Open the map<span className="sr-only">, opens in a new tab</span></a>
          </div>
        </div>
      </section>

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

      <Closing title="Send us a colour." body="A chip, a number or a finished part is enough to start. We match it in the polymer you run." />
    </>
  );
}
