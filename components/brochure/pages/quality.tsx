import { SampleNote } from "@/components/site/sample-note";
import { brochureCopy } from "@/content/brochure";
import { certifications, testimonial } from "@/content/company";
import { ToleranceTest } from "../live/tolerance-test";
import { Sheet } from "./parts";

export function QualityTest() {
  return <Sheet className="on-pigment"><ToleranceTest /></Sheet>;
}

export function QualityProof() {
  return (
    <Sheet folio={23}>
      <div className="bk-pad flex flex-1 flex-col">
        <blockquote>
          <p className="font-display-italic text-4xl leading-[1.08] tracking-[-0.025em] before:-ml-[0.42em] before:content-['“'] after:content-['”']">{testimonial.quote}</p>
          <footer className="mt-6 text-sm text-soft"><cite className="font-medium text-foreground not-italic">{testimonial.name}</cite>, {testimonial.role}</footer>
        </blockquote>
        <div className="mt-auto pt-10">
          <h2 className="text-2xl tracking-[-0.02em]">{brochureCopy.quality.proofTitle}</h2>
          <dl className="mt-5 text-sm">
            {certifications.map((c) => (
              <div key={c.name} className="grid grid-cols-[5fr_8fr] items-baseline gap-4 border-t border-line py-2.5"><dt className="data font-medium">{c.name}</dt><dd className="text-soft">{c.scope}</dd></div>
            ))}
          </dl>
          <SampleNote className="mt-4 text-xs">Sample certificates and testimonial, to be verified before launch</SampleNote>
        </div>
      </div>
    </Sheet>
  );
}
