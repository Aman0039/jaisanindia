import { PageHero } from "@/components/site/page-hero";
import { SampleNote } from "@/components/site/sample-note";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Shared layout for privacy and terms: a contents list beside a readable column. */
export function LegalPage({ title, intro, path, changed, sections }: { title: string; intro: string; path: string; changed: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero title={title} intro={intro} crumbs={[{ name: title, path }]} />
      <div className="shell grid gap-x-8 gap-y-12 pb-28 lg:grid-cols-12 lg:pb-40">
        <nav aria-label="On this page" className="lg:col-span-3">
          <ul className="border-t border-line pt-4 lg:sticky lg:top-28">
            {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="inline-block py-1.5 text-soft hover:text-foreground">{s.title}</a></li>)}
          </ul>
        </nav>
        <div className="lg:col-span-7 lg:col-start-5">
          <SampleNote className="mb-12 rounded-lg bg-paper-deep p-6 text-base text-foreground">This is a template. Have it reviewed by a lawyer before the site goes live.</SampleNote>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="mb-14 [&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-2 [&_p]:mt-4 [&_p]:max-w-[64ch] [&_ul]:mt-4 [&_ul]:max-w-[62ch] [&_ul]:list-disc [&_ul]:pl-5">
              <h2 className="display-sm">{s.title}</h2>
              {s.body}
            </section>
          ))}
          <p className="border-t border-line pt-5 text-sm text-faint">Last changed {changed}</p>
        </div>
      </div>
    </>
  );
}
