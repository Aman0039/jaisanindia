import { Suspense } from "react";
import { FormFallback } from "@/components/forms/form-fallback";
import { SampleForm } from "@/components/forms/sample-form";
import { Breadcrumbs } from "@/components/site/page-hero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Request a masterbatch sample",
  description: "Tell us the colour, the polymer and the part. Request a masterbatch or pigment sample from Jaisan India, Swarajya Industries or Parashar Colour Chem Industries.",
  path: "/request-sample",
  keywords: ["masterbatch sample", "colour matching request", "pigment sample India"],
});

export default function RequestSamplePage() {
  return (
    <div className="shell grid gap-x-8 gap-y-12 pt-[calc(var(--header-h)+1rem)] pb-24 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:pb-32">
      <header className="lg:col-span-7">
        <Breadcrumbs items={[{ name: "Request a sample", path: "/request-sample" }]} className="mb-10 pt-4 md:mb-14" />
        <h1 className="display-lg">Request a sample</h1>
        <p className="lede mt-6 max-w-[44ch]">Three short steps, then a review. Nothing is sent until you press send.</p>
      </header>
      <Suspense fallback={<FormFallback className="lg:col-span-7 lg:row-start-2" />}>
        <SampleForm />
      </Suspense>
    </div>
  );
}
