import { Reveal } from "@/components/site/reveal";
import { SampleNote } from "@/components/site/sample-note";
import { stats } from "@/content/site";
import { LetDown } from "./let-down";
import { Stat } from "./stat";

export function Statement() {
  return (
    <section aria-labelledby="statement-title" className="section">
      <div className="shell">
        <div className="grid items-end gap-x-8 gap-y-8 lg:grid-cols-12">
          <h2 id="statement-title" className="display-lg lg:col-span-7">Two pellets in a hundred colour all the rest.</h2>
          <div className="space-y-4 text-soft lg:col-span-4 lg:col-start-9">
            <p className="lede">Masterbatch is pigment already dispersed in resin. You add a small, measured dose at the hopper, and every bottle, pipe or fibre comes out the same shade. Typical dosage is 1–4%.</p>
            <p>We make it for packaging, automotive, agriculture, pipe, textile and appliance plants across India.</p>
          </div>
        </div>
        <div className="mt-14 md:mt-24"><LetDown /></div>
        <Reveal as="dl" stagger className="mt-20 grid grid-cols-[1fr_1.35fr] gap-x-8 gap-y-10 md:mt-32 lg:grid-cols-[1fr_1.7fr_1fr_1fr]">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-soft">{s.label}</dt>
              <dd className="font-display text-[9vw] sm:text-[clamp(3rem,5.6vw,5.5rem)] leading-none tracking-[-0.04em] whitespace-nowrap"><Stat value={s.value} suffix={s.suffix} /></dd>
            </div>
          ))}
        </Reveal>
        <SampleNote className="mt-8">Sample figures, to be verified before launch</SampleNote>
      </div>
    </section>
  );
}
