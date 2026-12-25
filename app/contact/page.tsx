import { Suspense } from "react";
import Link from "next/link";
import { ContactForm } from "@/components/forms/contact-form";
import { FormFallback } from "@/components/forms/form-fallback";
import { Breadcrumbs } from "@/components/site/page-hero";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact the sales and technical team",
  description: "Email, call or write to Swarajya Industries in Nagpur about masterbatch, pigments, data sheets and colour matching.",
  path: "/contact",
  keywords: ["masterbatch supplier contact", "masterbatch manufacturer Nagpur"],
});

export default function ContactPage() {
  const { salesEmail, infoEmail, phone, phoneHref, hours, address } = site.contact;
  const details = [
    { term: "Hours", value: hours },
    { term: "Everything else", value: <a href={`mailto:${infoEmail}`} className="link-draw">{infoEmail}</a> },
    { term: "Works and laboratory", value: <address className="not-italic">{address.street}, {address.city} {address.postalCode}, {address.region}, {address.countryName}</address> },
  ];
  return (
    <div className="grid pt-[var(--header-h)] lg:grid-cols-2">
      <div className="on-pigment">
        <div className="flex flex-col gap-14 px-[var(--gutter)] pt-6 pb-12 lg:sticky lg:top-[var(--header-h)] lg:min-h-[calc(100svh-var(--header-h))] lg:justify-between lg:pl-[max(var(--gutter),calc((100vw-96rem)/2+var(--gutter)))] lg:pb-16">
          <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} />
          <div>
            <h1 className="display-lg max-w-[9ch]">Ask the people who make it.</h1>
            <p className="mt-10 md:mt-14"><a href={`mailto:${salesEmail}`} className="link-draw display-sm break-words">{salesEmail}</a></p>
            <p className="mt-4"><a href={phoneHref} className="link-draw display-sm data">{phone}</a></p>
          </div>
          <dl className="max-w-xl">
            {details.map(({ term, value }) => (
              <div key={term} className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[11rem_1fr]"><dt>{term}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      <div className="px-[var(--gutter)] pt-14 pb-24 lg:pt-20 lg:pr-[max(var(--gutter),calc((100vw-96rem)/2+var(--gutter)))] lg:pb-32 lg:pl-[clamp(2.5rem,5vw,6rem)]">
        <Suspense fallback={<FormFallback />}><ContactForm /></Suspense>
        <p className="mt-10 text-soft">Need pellets to test? <Link href="/request-sample" className="underline underline-offset-4">Request a sample</Link> instead, so the lab has what it needs.</p>
      </div>
    </div>
  );
}
