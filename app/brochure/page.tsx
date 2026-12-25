import type { Metadata } from "next";
import "@/components/brochure/brochure.css";
import { Book } from "@/components/brochure/book/book";
import { brochurePages } from "@/components/brochure/pages";
import { noScriptCss } from "@/components/brochure/static-css";
import { JsonLd } from "@/components/site/json-ld";
import { PDF_PATH } from "@/content/brochure";
import { site } from "@/content/site";
import { abs, breadcrumbLd, pageMeta } from "@/lib/seo";

const title = "Masterbatch and pigments brochure";
const description = "Leaf through 28 pages on colour, black, white and additive masterbatch, pigments, every grade, and how each batch is made. Also as a PDF.";

export const metadata: Metadata = pageMeta({ title, description, path: "/brochure", keywords: ["masterbatch brochure", "masterbatch catalogue PDF", "pigment brochure India"] });

export default function BrochurePage() {
  return (
    <>
      <noscript><style>{noScriptCss}</style></noscript>
      <JsonLd data={[
        breadcrumbLd([{ name: "Home", path: "/" }, { name: "Brochure", path: "/brochure" }]),
        { "@context": "https://schema.org", "@type": "DigitalDocument", name: `${site.name}: ${title}`, description, url: abs("/brochure"), inLanguage: "en-IN", publisher: { "@id": abs("/#organization") }, encoding: { "@type": "MediaObject", contentUrl: abs(PDF_PATH), encodingFormat: "application/pdf" } },
      ]} />
      <h1 className="sr-only">{site.name} brochure: masterbatch and pigments</h1>
      <Book pages={brochurePages} />
    </>
  );
}
