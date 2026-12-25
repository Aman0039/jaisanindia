import { Button } from "@/components/ui/button";
import { brochureCopy } from "@/content/brochure";
import { site } from "@/content/site";
import Link from "next/link";
import { SavedShades } from "../live/saved-shades";
import { Sheet } from "./parts";

/** The name is set on two lines as its two words: swa (self) and rajya (rule). */
export function FrontCover() {
  return (
    <Sheet className="on-pigment justify-between overflow-hidden">
      <p lang="mr" className="bk-cover-word font-deva select-none"><span className="sr-only">{site.devanagari}</span><span aria-hidden="true">स्व</span><span aria-hidden="true">राज्य</span></p>
      <div className="flex items-end justify-between gap-6 px-12 pb-11 pl-14 text-lg leading-tight">
        <p className="font-medium">{site.name}</p>
        <p className="text-right">{brochureCopy.coverLine}</p>
      </div>
    </Sheet>
  );
}

export function BackCover() {
  const { title, body } = brochureCopy.sample;
  const { salesEmail, phone, phoneHref, address } = site.contact;
  return (
    <Sheet className="on-pigment overflow-hidden">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-6xl leading-[0.92] tracking-[-0.045em]">{title}</h2>
        <p className="mt-8 max-w-[30ch] text-lg leading-snug">{body}</p>
        <SavedShades />
        <div className="mt-8"><Button asChild className="h-auto px-8 py-4 text-base"><Link href="/request-sample">Request a sample</Link></Button></div>
        <div className="mt-auto grid gap-x-8 gap-y-4 pt-10 text-sm sm:grid-cols-2">
          <address className="not-italic">{site.name}<br />{address.street}<br />{address.city} {address.postalCode}, {address.region}</address>
          <p className="sm:text-right"><a href={`mailto:${salesEmail}`} className="link-draw">{salesEmail}</a><br /><a href={phoneHref} className="link-draw data mt-1 inline-block">{phone}</a></p>
        </div>
      </div>
    </Sheet>
  );
}
