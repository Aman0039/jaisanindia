import { RenderImage } from "@/components/site/render-image";
import { brochureCopy } from "@/content/brochure";
import { Sheet, type PageProps } from "./parts";

export function OrderImage() {
  return (
    <Sheet className="bg-paper-deep">
      <RenderImage src="/renders/lab-plaques.webp" alt="A fan of moulded colour plaques, from white through every hue to black" tone="#cfc6b8" sizes="(min-width: 960px) 110vw, 220vw" className="absolute inset-0 rounded-none" imgClassName="object-[14%_50%]" />
    </Sheet>
  );
}

export function OrderSteps({ folio }: PageProps) {
  const { title, steps, askTitle, ask } = brochureCopy.order;
  return (
    <Sheet folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="max-w-[12ch] text-5xl tracking-[-0.04em]">{title}</h2>
        <ol className="mt-auto pt-4">
          {steps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[1fr_9fr] items-baseline gap-5 border-t border-line py-2">
              <span aria-hidden="true" className="data font-display text-2xl leading-none tracking-[-0.03em]">{i + 1}</span>
              <div><h3 className="text-lg leading-tight">{step.title}</h3><p className="mt-1 text-sm leading-normal text-soft">{step.body}</p></div>
            </li>
          ))}
        </ol>
        <div className="mt-4 bg-paper-deep px-6 py-4">
          <h3 className="text-base">{askTitle}</h3>
          <p className="mt-1.5 text-sm leading-normal text-soft">{ask}</p>
        </div>
      </div>
    </Sheet>
  );
}
