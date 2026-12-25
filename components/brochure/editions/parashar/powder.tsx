import { Mark } from "@/components/brand/mark";
import { RenderImage } from "@/components/site/render-image";
import { companies, director, getCompany } from "@/content/companies";
import { PAGE_IMAGE_SIZES, Sheet, type PageProps } from "../../pages/parts";
import { Plate } from "./plate";

export function PowderImage() {
  return (
    <Sheet className="justify-end bg-(--pr-powder) text-white">
      <RenderImage src="/renders/powder-crimson.webp" alt="A ridge of crimson pigment powder, close enough to see the grains" tone="#6d0c1c" sizes={PAGE_IMAGE_SIZES} className="absolute inset-0 rounded-none" />
    </Sheet>
  );
}

export function PowderStory({ folio }: PageProps) {
  const { name } = getCompany("parashar");
  return (
    <Plate folio={folio} tab="#fff" className="pr-crimson">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-6xl leading-[0.9]">Every colour in here was a powder first.</h2>
        <div className="mt-auto max-w-[43ch] space-y-4 pt-10 text-lg leading-snug">
          <p>{name} makes pigment and masterbatch. This book starts at the grain and follows it: into light, through heat, and into a pellet you can dose.</p>
          <p>{director.name} is the {director.role}.</p>
        </div>
        <div className="mt-8 border-t border-line pt-5">
          <p className="text-sm">Three companies at one address in Bhiwandi. All three make masterbatch and pigment.</p>
          <ul className="mt-4 flex justify-between gap-4 max-[960px]:flex-col">
            {companies.map((c) => <li key={c.id} className="flex items-center gap-3 text-sm leading-tight"><Mark company={c.id} mono className="size-12 shrink-0" /><span>{c.short}<br />{c.tail}</span></li>)}
          </ul>
        </div>
      </div>
    </Plate>
  );
}
