import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Breadcrumbs } from "@/components/site/page-hero";
import { SampleNote } from "@/components/site/sample-note";
import { Button } from "@/components/ui/button";
import { addressLines, director, mailHref, mapHref, telHref, whatsappHref, type Company } from "@/content/companies";
import { products } from "@/content/products";
import { vcardPath } from "@/lib/vcard";
import { StandingBook } from "../book";
import { CopyNumber } from "../copy-number";
import { groundOf } from "../field";
import { OtherCompanies } from "../others";
import { spectrum } from "./dots";
import { Powder } from "./powder";
import { RangeIndex, type RangeItem } from "./range-index";

const opening = ["organic-pigments", "inorganic-pigments", "effect-pigments", "specialty-pigments"];
const items: RangeItem[] = [...products].sort((a, b) => Number(opening.includes(b.slug)) - Number(opening.includes(a.slug)))
  .map(({ slug, name, kind, summary, image, tone }) => ({ slug, name, kind, summary, image, tone }));

const forms = [
  { title: "Take the powder", when: "when you compound yourself.", points: ["You set the loading and the carrier", "It suits inks and coatings as well as plastics", "You need the shear to break it down, and a way to handle dust"], link: { href: "/products/organic-pigments", label: "See organic pigments" } },
  { title: "Take the pellet", when: "when you mould, blow or spin.", points: ["The dispersing is already done", "It feeds at the hopper beside your polymer", "You add a few pellets in every hundred"], link: { href: "/products/colour-masterbatch", label: "See colour masterbatch" } },
];

/** This page speaks in the plain sans, never in the serif of the rest of the site. */
const big = "font-sans font-medium tracking-[-0.055em] leading-[0.92] text-balance";

export function ParasharPage({ company: c }: { company: Company }) {
  return (
    <div style={groundOf(c, "paper")} className="overflow-clip">
      <section className="relative pt-[var(--header-h)] lg:min-h-[100svh]">
        <div className="shell relative grid gap-x-8 pt-6 pb-14 md:pt-8 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-12 lg:pb-12">
          <div className="relative z-10 flex flex-col lg:pointer-events-none lg:col-span-7 lg:*:pointer-events-auto">
            <Breadcrumbs items={[{ name: c.name, path: c.path }]} />
            <h1 className={`${big} mt-10 text-[clamp(3.25rem,8vw,7.75rem)] lg:mt-[7svh]`}>Parashar <span className="block">Colour Chem</span> <span className="block">Industries</span></h1>
            <p className="mt-6 text-[clamp(1.375rem,2.2vw,2rem)] leading-tight font-medium tracking-[-0.035em] text-[#c4122f] lg:mt-8">{c.line}</p>
            <p className="mt-3 max-w-[36ch] text-lg text-soft">Pigment and masterbatch from Bhiwandi, told from the powder up.</p>
            <div className="mt-7 flex flex-wrap gap-2.5 lg:mt-auto lg:pt-8">
              <Button asChild size="lg"><Link href={c.brochure.path}>Open the brochure</Link></Button>
              <Button asChild size="lg" variant="outline"><a href={whatsappHref(c)} target="_blank" rel="noopener">WhatsApp</a></Button>
            </div>
          </div>
          <Powder className="mt-10 lg:absolute lg:right-[var(--gutter)] lg:bottom-12 lg:mt-0 lg:w-[min(46vw,(100svh-var(--header-h)-6.5rem)/1.2)]" />
        </div>
      </section>

      <section aria-labelledby="pc-story" className="relative isolate flex min-h-[max(40rem,92svh)] flex-col justify-between bg-[#6d0c1c] text-white">
        <Image src="/renders/powder-crimson.webp" alt="A ridge of crimson pigment powder, seen very close" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="shell pt-20 lg:pt-28"><h2 id="pc-story" className={`${big} max-w-[13ch] text-[clamp(2.75rem,7.4vw,7rem)]`}>Every colour starts as a sack of dust.</h2></div>
        <div className="shell grid pt-24 pb-14 lg:grid-cols-12 lg:pb-20">
          <p className="max-w-[46ch] text-lg leading-snug font-medium lg:col-span-5 lg:col-start-8 lg:text-xl">Dry pigment arrives in clusters. A cluster that survives the mixing is a speck in a film, a weak place in a fibre, and colour you paid for but cannot see. Break it down, wet every particle, and the same weight of powder gives a deeper, cleaner shade.</p>
        </div>
      </section>

      <section aria-labelledby="pc-ranges" className="shell section">
        <div className="mb-12 grid items-end gap-x-8 gap-y-5 lg:mb-20 lg:grid-cols-12">
          <h2 id="pc-ranges" className={`${big} text-[clamp(2.75rem,6.4vw,6rem)] lg:col-span-8`}>Pigments open the list. Masterbatch completes it.</h2>
          <p className="max-w-[34ch] text-lg text-soft lg:col-span-4 lg:pb-1">Eight ranges, four of each. Every one has its own page with grades and dosage.</p>
        </div>
        <RangeIndex items={items} />
        <SampleNote className="mt-6">Sample data: range descriptions are to be confirmed against the data sheets.</SampleNote>
      </section>

      <section aria-labelledby="pc-forms" className="shell pb-[clamp(5rem,11vw,10rem)]">
        <h2 id="pc-forms" className={`${big} text-[clamp(2.25rem,4.4vw,4rem)]`}>Powder or pellet?</h2>
        <div className="mt-10 grid gap-x-8 gap-y-14 lg:mt-16 lg:grid-cols-2">
          {forms.map((f, i) => (
            <div key={f.title}>
              <FormArt pellet={i === 1} />
              <h3 className="mt-8 text-[1.75rem] leading-tight font-medium tracking-[-0.035em]">{f.title} <span className="text-soft">{f.when}</span></h3>
              <ul className="mt-5 max-w-[52ch] text-lg">{f.points.map((p) => <li key={p} className="border-t border-line py-3">{p}</li>)}</ul>
              <Link href={f.link.href} className="link-draw mt-4 inline-block py-1">{f.link.label}</Link>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="pc-book" className="group/book bg-[#f4f4f2]">
        <div className="shell grid items-center gap-x-8 gap-y-14 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-6">
            <h2 id="pc-book" className={`${big} text-[clamp(2.75rem,6.4vw,6rem)]`}>A colour atlas you can keep.</h2>
            <p className="mt-6 max-w-[40ch] text-lg text-soft">From dry pigment to finished shade, with every grade and a wall of colours to choose from. Read it here, or save it as a PDF.</p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Button asChild size="lg"><Link href={c.brochure.path}>Open the brochure</Link></Button>
              <Button asChild size="lg" variant="outline"><a href={c.brochure.pdf} download={c.brochure.fileName}>Save the PDF</a></Button>
            </div>
          </div>
          <Link href={c.brochure.path} tabIndex={-1} aria-hidden="true" className="max-lg:order-first lg:col-span-5 lg:col-start-8"><StandingBook company={c} className="mx-auto w-[min(70vw,30rem)] lg:mr-0" /></Link>
        </div>
      </section>

      <section aria-labelledby="pc-contact" id="contact" className="pb-20">
        <div className="relative isolate flex flex-col-reverse lg:block lg:h-[min(62vw,64rem)]">
          <Image src="/renders/powder-spectrum.webp" alt="A curved row of fine pigment powders, from red to violet" width={1600} height={1200} sizes="100vw" className="-z-10 w-full lg:absolute lg:inset-0 lg:h-full lg:object-cover lg:object-[50%_70%]" />
          <div className="shell pt-20 lg:pt-28"><h2 id="pc-contact" className={`${big} text-[clamp(3.25rem,8vw,7.75rem)]`}>Bring us <span className="block">a colour.</span></h2></div>
        </div>
        <div className="shell">
        <div className="mt-10 grid gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[clamp(1.75rem,2.6vw,2.375rem)] leading-tight font-medium tracking-[-0.045em]">Speak to {director.name}, <span className="block text-soft">{director.role}, {c.name}</span></p>
            <div className="mt-9 flex flex-wrap gap-2.5">
              <Button asChild size="lg"><a href={whatsappHref(c)} target="_blank" rel="noopener">WhatsApp</a></Button>
              <Button asChild size="lg" variant="outline"><Link href={`/contact?company=${c.id}`}>Write a message</Link></Button>
              <Button asChild size="lg" variant="outline"><a href={vcardPath(c)}>Save the contact</a></Button>
            </div>
          </div>
          <dl className="text-lg lg:col-span-5">
            <div className="flex items-center justify-between gap-4 border-t border-line py-2"><dt className="sr-only">Phone</dt><dd className="flex flex-1 items-center justify-between"><a href={telHref(c)} className="data text-[clamp(1.75rem,2.6vw,2.375rem)] font-medium tracking-[-0.045em] whitespace-nowrap hover:text-[#c4122f]">{c.phone}</a><CopyNumber company={c} className="-mr-2.5" /></dd></div>
            <div className="border-t border-line py-4"><dt className="sr-only">Email</dt><dd><a href={mailHref(c)} className="link-draw">{c.email}</a></dd></div>
            <div className="border-t border-line py-4"><dt className="sr-only">Address</dt><dd><address className="not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address><a href={mapHref} target="_blank" rel="noopener" className="link-draw mt-3 inline-block">Open the map</a></dd></div>
          </dl>
        </div>
        <div className="mt-20 flex flex-wrap items-end justify-between gap-x-12 gap-y-8"><Logo company="parashar" className="text-[1.375rem]" /><OtherCompanies company={c} /></div>
        </div>
      </section>
    </div>
  );
}

/** A heap of powder seen from the side: thick at the foot, thin at the top. A round cap on a line of no length is one grain. */
function heap(x: number, seed: number) {
  const noise = (n: number) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  return Array.from({ length: 640 }, (_, n) => {
    const up = (1 - Math.sqrt(noise(n))) * 78, half = 47 * (1 - up / 80), side = (noise(n + 900) + noise(n + 1800) - 1) * half * (n % 9 ? 1 : 1.25);
    return `M${(x + side).toFixed(1)} ${(172 - up).toFixed(1)}h0`;
  }).join("");
}

/** Seven heaps of powder, or the same colour held in seven pellets. */
function FormArt({ pellet }: { pellet: boolean }) {
  return (
    <svg viewBox="0 0 700 260" aria-hidden="true" className="w-full bg-[#f4f4f2]">
      {spectrum.map((fill, i) => pellet
        ? <rect key={fill} x={34 + i * 94} y={62} width={68} height={136} rx={34} fill={fill} />
        : <path key={fill} d={heap(68 + i * 94, i)} stroke={fill} strokeWidth={3} strokeLinecap="round" fill="none" />)}
    </svg>
  );
}
