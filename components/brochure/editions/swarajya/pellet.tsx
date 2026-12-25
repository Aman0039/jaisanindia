import { RenderImage } from "@/components/site/render-image";
import type { PageProps } from "../../pages/parts";
import { Cutaway } from "./cutaway";
import { Page } from "./page";

export function PelletMacro({ folio }: PageProps) {
  return (
    <Page folio={folio} className="bg-[#efe6d6]">
      <RenderImage src="/renders/pellet-macro.webp" alt="One saffron masterbatch pellet, many times its real size" tone="#efe6d6" sizes="(min-width: 960px) 80vw, 170vw" className="absolute inset-0 rounded-none" imgClassName="object-[38%_50%] max-[960px]:object-[34%_50%]" />
      {/* 2 per cent of an A4 half sheet is 3 mm. */}
      <p className="absolute inset-x-12 top-12 flex items-center gap-4 text-sm"><span aria-hidden="true" className="size-[2cqw] shrink-0 rounded-full bg-[#ea6500]" /><span><span className="bk-print-only">Real size, about 3 mm.</span><span className="bk-live-only">The dot is about its real size on the printed page: 3 mm.</span></span></p>
    </Page>
  );
}

export function PelletOpen({ folio }: PageProps) {
  return (
    <Page folio={folio}>
      <div className="bk-pad flex min-h-0 flex-1 flex-col">
        <h2 className="text-5xl tracking-[-0.04em]">Cut one open.</h2>
        <p className="mt-4 max-w-[52ch] text-soft">There are two things inside. Pigment, which is the colour, and carrier resin, which holds it and melts into the polymer you run.</p>
        <Cutaway />
      </div>
    </Page>
  );
}
