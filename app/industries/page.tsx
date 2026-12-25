import Link from "next/link";
import { IndustryPosters } from "@/components/catalogue/industries/industry-posters";
import { PageHero } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import { industries } from "@/content/industries";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  sharedCard: true,
  title: "Industries we make colour for",
  description: "Masterbatch and pigments for packaging, automotive, agriculture, pipe, textile and appliance makers, with the problems each one brings us.",
  path: "/industries",
  keywords: ["masterbatch for packaging", "automotive masterbatch", "pipe grade masterbatch", "fibre masterbatch"],
});

export default function IndustriesPage() {
  return (
    <>
      <PageHero title="Six industries, six ways colour goes wrong." intro="Each one asks something different of a pellet. Start with the one you work in." crumbs={[{ name: "Industries", path: "/industries" }]} />
      <IndustryPosters industries={industries} />
      <section className="section shell grid gap-8 lg:grid-cols-12 lg:items-end">
        <h2 className="display-md lg:col-span-7">Making something that is not here? Tell us about the part.</h2>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:col-start-9">
          <Button asChild size="lg"><Link href="/contact">Ask a question</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/products">See all products</Link></Button>
        </div>
      </section>
    </>
  );
}
