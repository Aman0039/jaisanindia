import Image from "next/image";
import { RenderImage } from "@/components/site/render-image";
import { brochureCopy } from "@/content/brochure";
import { site } from "@/content/site";
import { BackCover } from "./covers";

/** The PDF opens on a full landscape sheet. The book on the website keeps its single-page covers. */
export function PrintFrontCover() {
  return (
    <div className="on-pigment relative col-span-2 h-full overflow-hidden">
      <p lang="mr" className="bk-print-word font-deva"><span className="sr-only">{site.devanagari}</span><span aria-hidden="true">{site.devanagari}</span></p>
      <Image src="/hero-poster.webp" alt="" width={2200} height={1000} sizes="100vw" className="absolute inset-x-0 bottom-0 h-auto w-full" />
      <div className="absolute inset-x-0 top-0 flex items-baseline justify-between px-[12mm] pt-[10mm] text-[13pt] leading-tight">
        <p className="font-medium">{site.name}</p>
        <p>{brochureCopy.coverLine}</p>
      </div>
    </div>
  );
}

export function PrintBackCover() {
  return (
    <>
      <div className="bk-page"><BackCover /></div>
      <div className="bk-page"><RenderImage src="/renders/process-strands.webp" alt="Coloured strands leaving the extruder, from amber to violet" tone="#141210" sizes="200vw" className="absolute inset-0 rounded-none" imgClassName="object-[38%_50%]" /></div>
    </>
  );
}
