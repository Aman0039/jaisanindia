import Link from "next/link";
import { Breadcrumbs } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import { whatsappHref, type Company } from "@/content/companies";
import { groundOf } from "../field";

const parts = [
  { word: "स्व", sound: "sva", meaning: "one’s own" },
  { word: "राज्य", sound: "rājya", meaning: "rule" },
];
/** Tones from the saffron down to burnt orange, so the petals read as shade on shade. */
const petals = ["#ffab3d", "#ffa22e", "#fb8c13", "#f27a06", "#e56a00"];

/** One petal of the mark, standing on 0,0 and pointing up. */
const PETAL = "M0 0C-6 -24 -14 -52 -13.5 -84A13.5 13.5 0 0 1 13.5 -84C14 -52 6 -24 0 0Z";

/** The name fills the screen with its meaning written underneath, and the five petals open behind it. */
export function SwarajyaHero({ company }: { company: Company }) {
  return (
    <section style={groundOf(company)} className="relative isolate flex min-h-[100svh] flex-col overflow-clip pt-[var(--header-h)] pb-10 md:pb-14">
      <svg viewBox="-100 -100 200 200" aria-hidden="true" className="absolute bottom-0 left-[52%] -z-10 size-[195svh] max-w-none -translate-x-1/2 translate-y-1/2 overflow-visible max-lg:-left-2 max-lg:size-[150svh]">
        {petals.map((fill, i) => <path key={fill} d={PETAL} fill={fill} className="sj-petal" style={{ "--turn": `${-46 + i * 25}deg` } as React.CSSProperties} />)}
      </svg>
      <div className="shell pt-6 md:pt-8"><Breadcrumbs items={[{ name: company.name, path: company.path }]} /></div>
      <div className="shell flex flex-1 flex-col justify-between gap-10">
        <div className="flex flex-col gap-y-6 pt-10 lg:flex-row lg:pt-[3svh]">
          {parts.map((part) => (
            <div key={part.sound} className="max-lg:flex max-lg:items-end max-lg:gap-4 max-lg:even:flex-col max-lg:even:items-start max-lg:even:gap-0">
              <p lang="mr" className="-ml-[0.03em] font-deva text-[51vw] leading-[0.86] whitespace-nowrap sm:text-[38vw] lg:text-[min(31.4vw,51svh)] lg:leading-[0.84]">{part.word}</p>
              <p className="max-lg:pb-[9vw] lg:pl-1"><i lang="sa-Latn" className="font-display-italic text-2xl lg:text-3xl">{part.sound}</i><br /><span className="text-lg">{part.meaning}</span></p>
            </div>
          ))}
        </div>
        <div className="grid items-end gap-x-8 gap-y-6 lg:grid-cols-12">
          <h1 className="display-md lg:col-span-5">{company.name}</h1>
          <p className="max-w-[38ch] text-lg leading-snug lg:col-span-3 lg:text-xl">Masterbatch and pigment from Bhiwandi, under a name that means self-rule.</p>
          <div className="flex flex-wrap gap-2.5 lg:col-span-4 lg:justify-end">
            <Button asChild size="lg"><Link href={company.brochure.path}>Open the brochure</Link></Button>
            <Button asChild size="lg" variant="outline"><a href={whatsappHref(company)} target="_blank" rel="noopener">WhatsApp</a></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
