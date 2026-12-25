import { site } from "@/content/site";

/** Holds the form's place while it loads. Without JavaScript it gives the direct contact details. */
export function FormFallback({ className }: { className?: string }) {
  const { salesEmail, phone, phoneHref } = site.contact;
  return (
    <div className={className}>
      <div className="h-2 rounded-full bg-foreground/15" />
      <div className="mt-12 min-h-[70svh]">
        <p className="text-faint">Loading the form</p>
        <noscript><p className="lede mt-4">This form needs JavaScript. Email <a href={`mailto:${salesEmail}`} className="underline">{salesEmail}</a> or call <a href={phoneHref} className="data underline">{phone}</a> and we will take the details from there.</p></noscript>
      </div>
    </div>
  );
}
