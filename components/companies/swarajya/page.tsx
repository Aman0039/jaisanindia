import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { SampleNote } from "@/components/site/sample-note";
import { Button } from "@/components/ui/button";
import { Mark } from "@/components/brand/mark";
import { addressLines, director, mailHref, mapHref, telHref, whatsappHref, type Company } from "@/content/companies";
import { products, type ProductKind } from "@/content/products";
import { vcardPath } from "@/lib/vcard";
import Image from "next/image";
import { StandingBook } from "../book";
import { CopyNumber } from "../copy-number";
import { groundOf } from "../field";
import { OtherCompanies } from "../others";
import { SwarajyaHero } from "./hero";
import { PetalFan } from "./petal-fan";

const words = [
  { word: "रंग", sound: "rang", title: "Colour", body: "Send a chip, a reference number or a finished part. The work starts from the colour you hold in your hand." },
  { word: "मेळ", sound: "mel", title: "Match", body: "We match it in the polymer you run, because the same pigment looks one way in PP and another in PET." },
  { word: "शब्द", sound: "shabd", title: "Word", body: "You approve a moulded plaque. From then on that plaque, and not a memory of it, is what each batch is held against." },
];

const Range = ({ kind, title, id }: { kind: ProductKind; title: string; id?: string }) => (
  <div id={id} className="scroll-mt-28">
    <h3 className="font-display-italic text-2xl">{title}</h3>
    <ul className="mt-5 border-b border-line">
      {products.filter((p) => p.kind === kind).map((p) => (
        <li key={p.slug} className="border-t border-line">
          <Link href={`/products/${p.slug}`} className="group grid items-baseline gap-x-6 gap-y-1 py-5 sm:grid-cols-[14rem_1fr] lg:grid-cols-1 xl:grid-cols-[15rem_1fr]">
            <span className="font-display text-[1.625rem] leading-tight tracking-[-0.02em] underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-colors duration-300 group-hover:decoration-current">{p.name}</span>
            <span className="text-soft">{p.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export function SwarajyaPage({ company: c }: { company: Company }) {
  return (
    <div style={groundOf(c, "paper")} className="overflow-clip">
      <SwarajyaHero company={c} />

      <section aria-labelledby="sj-story" className="relative isolate flex flex-col justify-end bg-[#f3ede2] lg:min-h-[max(46rem,100svh)]">
        <div className="relative aspect-[4/3] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto"><Image src="/renders/saffron-pour.webp" alt="Saffron masterbatch pellets spilling across white paper" fill sizes="100vw" className="object-cover object-[80%_20%] lg:object-[100%_0%]" /></div>
        <div className="shell pt-10 pb-20 lg:pb-24">
          <h2 id="sj-story" className="display-lg max-w-[11ch] leading-[1.02]">Self-rule, pressed into a pellet.</h2>
          <p className="mt-8 max-w-[52ch] text-lg text-soft lg:max-w-[30ch]">Swarajya is an old idea in Maharashtra: govern your own affairs, and answer for them. On a masterbatch line the idea is practical. The recipe, the machine and the check are in one place, so when you have a question there is one door to knock on.</p>
        </div>
      </section>

      <section aria-labelledby="sj-words" className="section shell">
        <h2 id="sj-words" className="display-md max-w-[20ch]">Three Marathi words that explain the work.</h2>
        <Reveal as="ol" stagger className="mt-14 lg:mt-20">
          {words.map((w) => (
            <li key={w.sound} className="grid items-center gap-x-8 gap-y-3 border-t border-line py-8 lg:grid-cols-12 lg:py-6">
              <p lang="mr" className="font-deva text-[clamp(6.5rem,18vw,17rem)] leading-[1.2] whitespace-nowrap text-[#d95b00] lg:col-span-6">{w.word}</p>
              <div className="lg:col-span-5 lg:col-start-8">
                <h3 className="display-sm">{w.title} <i lang="mr-Latn" className="font-display-italic text-soft">{w.sound}</i></h3>
                <p className="mt-3 max-w-[44ch] text-lg text-soft">{w.body}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </section>

      <section aria-labelledby="sj-ranges" className="pb-[clamp(5rem,11vw,10rem)]">
        <div className="shell grid items-end gap-x-8 gap-y-5 pb-12 lg:grid-cols-12 lg:pb-16">
          <h2 id="sj-ranges" className="display-lg lg:col-span-8">Masterbatch first, then the pigments.</h2>
          <p className="max-w-[36ch] text-lg text-soft lg:col-span-4 lg:pb-2">Four petals of pellets and one of powder. Choose a petal, or go straight to a range below.</p>
        </div>
        <PetalFan />
        <div className="shell mt-20 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <Range kind="masterbatch" title="Masterbatch" />
          <Range kind="pigment" title="Pigments" id="swarajya-pigments" />
        </div>
        <SampleNote className="shell mt-6">Sample data: range descriptions are to be confirmed against the data sheets.</SampleNote>
      </section>

      <section aria-labelledby="sj-book" className="group/book bg-[#f3e6cf]">
        <div className="shell grid items-center gap-x-8 gap-y-14 py-20 lg:min-h-[48rem] lg:grid-cols-12 lg:py-24">
          <Link href={c.brochure.path} tabIndex={-1} aria-hidden="true" className="lg:col-span-5"><StandingBook company={c} className="mx-auto w-[min(70vw,27rem)] lg:mx-0" /></Link>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 id="sj-book" className="display-md">The book of masterbatch.</h2>
            <p className="mt-6 max-w-[40ch] text-lg text-soft">How a pellet works, what it carries, how much to add and which grade to ask for. Read it here, or save it as a PDF.</p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Button asChild size="lg"><Link href={c.brochure.path}>Open the brochure</Link></Button>
              <Button asChild size="lg" variant="outline"><a href={c.brochure.pdf} download={c.brochure.fileName}>Save the PDF</a></Button>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="sj-contact" id="contact" style={groundOf(c)} className="section relative isolate overflow-clip">
        <Mark company="swarajya" mono className="absolute -right-[6vw] bottom-[-14%] -z-10 w-[min(58vw,54rem)] text-[#f98b12]" />
        <div className="shell">
          <h2 id="sj-contact" className="display-lg max-w-[12ch]">Ask for {director.name}.</h2>
          <p className="mt-5 text-lg lg:text-xl">{director.role}, {c.name}</p>
          <p className="mt-12 flex items-center gap-3 lg:mt-20"><a href={telHref(c)} className="data font-display text-[clamp(2.375rem,8.6vw,8rem)] leading-none tracking-[-0.045em] whitespace-nowrap underline decoration-transparent decoration-2 underline-offset-[0.14em] transition-colors duration-300 hover:decoration-current">{c.phone}</a><CopyNumber company={c} className="lg:size-14" /></p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <Button asChild size="lg"><a href={whatsappHref(c)} target="_blank" rel="noopener">WhatsApp</a></Button>
            <Button asChild size="lg" variant="outline"><Link href={`/contact?company=${c.id}`}>Write a message</Link></Button>
            <Button asChild size="lg" variant="outline"><a href={vcardPath(c)}>Save the contact</a></Button>
          </div>
          <div className="mt-16 grid max-w-4xl gap-x-12 gap-y-8 border-t border-line pt-6 text-lg sm:grid-cols-2">
            <p><a href={mailHref(c)} className="link-draw">{c.email}</a></p>
            <div><address className="not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address><a href={mapHref} target="_blank" rel="noopener" className="link-draw mt-3 inline-block">Open the map</a></div>
          </div>
          <OtherCompanies company={c} className="mt-20" />
        </div>
      </section>
    </div>
  );
}
