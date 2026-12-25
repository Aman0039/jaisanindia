"use client";
import Link from "next/link";
import { usePigment } from "@/components/site/pigment-provider";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export function Closing() {
  const { shade } = usePigment();
  return (
    <section aria-labelledby="closing-title" className="on-pigment">
      <div className="shell flex min-h-[88svh] flex-col justify-between gap-16 py-[clamp(4rem,8vw,7rem)]">
        <h2 id="closing-title" className="display-lg max-w-[17ch] lg:text-[clamp(5rem,9vw,9rem)]">Hold {shade.name} in your hand.</h2>
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <p className="max-w-[38ch] text-xl leading-snug lg:col-span-5">Tell us your polymer, your process and the shade you want. Standard colours leave the works in <span className="whitespace-nowrap">5–7 days</span>.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:col-span-7 lg:justify-end">
            <a href={site.contact.phoneHref} className="data link-draw py-2 text-lg">{site.contact.phone}</a>
            <Button asChild size="lg" className="hover:bg-on-pigment/85 hover:text-pigment"><Link href="/request-sample">Request a sample</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
