import Link from "next/link";
import { SampleNote } from "@/components/site/sample-note";
import { certifications, testimonial } from "@/content/company";
import { Tolerance } from "./tolerance";

export function Proof() {
  return (
    <section aria-labelledby="proof-title" className="bg-paper-deep pt-[clamp(5rem,11vw,10rem)] pb-[clamp(5rem,11vw,10rem)]">
      <div className="shell mb-10 md:mb-16">
        <h2 id="proof-title" className="display-lg max-w-[14ch]">You should not see the join.</h2>
        <p className="lede mt-5 max-w-[52ch]">ΔE is the measured distance between two colours. Drag the slider to see what a loose tolerance does to a repeat order.</p>
      </div>
      <Tolerance />
      <div className="shell mt-20 grid gap-x-8 gap-y-16 md:mt-32 lg:grid-cols-12">
        <figure className="lg:col-span-7">
          <blockquote className="display-md max-w-[22ch]"><p>“{testimonial.quote}”</p></blockquote>
          <figcaption className="mt-7"><span className="font-medium">{testimonial.name}</span><br /><span className="text-soft">{testimonial.role}</span></figcaption>
          <SampleNote className="mt-4">Sample testimonial, to be verified before launch</SampleNote>
        </figure>
        <div className="lg:col-span-4 lg:col-start-9">
          <dl className="divide-y divide-line border-y border-line">
            {certifications.map((c) => <div key={c.name} className="py-4"><dt className="text-lg font-medium">{c.name}</dt><dd className="text-soft">{c.scope}</dd></div>)}
          </dl>
          <SampleNote className="mt-4">Sample certificates, to be verified before launch</SampleNote>
          <Link href="/quality" className="link-draw mt-6 inline-block font-medium">See how we test</Link>
        </div>
      </div>
    </section>
  );
}
