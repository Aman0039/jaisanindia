import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/company/legal-page";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ sharedCard: true, title: "Terms of use", description: "The terms for using this website, including how to treat on-screen colours and technical figures.", path: "/terms" });

const { email, address } = site.contact;

const sections: LegalSection[] = [
  { id: "use", title: "Using this site", body: <p>This website describes the products of {site.name}, Swarajya Industries and Parashar Colour Chem Industries. “We” means these three companies. You may read it, save shades and send enquiries for your own business. Please do not try to break it, overload it or send false requests through it.</p> },
  { id: "colour", title: "Colours on a screen", body: <p>A screen cannot show a pigment exactly. Every shade, Lab value and ΔE figure on this site is a guide for choosing. The moulded plaque that you approve is the only colour standard for an order.</p> },
  { id: "technical", title: "Technical information", body: <p>Dosages, stability figures and grades are typical values, not a guarantee for your part. Test each material in your own machine and for your own use. For food contact, toys, medical or safety parts, ask us for the documents that apply to the exact grade before you use it.</p> },
  { id: "orders", title: "Samples and orders", body: <p>Sending a form is a request, not an order. A sale is made only when the company you deal with confirms it in writing, and the terms in that confirmation apply to it.</p> },
  { id: "content", title: "Our content", body: <p>The text, pictures, brochures and logos on this site belong to the three companies or are used with permission. You may share a page or a brochure with colleagues and customers. Ask us before you use them for anything else.</p> },
  { id: "liability", title: "Responsibility", body: <p>We try to keep the site correct and available, but we cannot promise that it always will be. As far as the law allows, we are not responsible for loss caused by relying on the site alone. Nothing here limits a responsibility that the law does not let us limit.</p> },
  { id: "law", title: "Law", body: <p>These terms are governed by the laws of India. Courts in {address.city}, {address.region} have jurisdiction.</p> },
  { id: "questions", title: "Questions", body: <p>Write to <a href={`mailto:${email}`}>{email}</a>. How we handle your details is in the <Link href="/privacy">privacy notice</Link>.</p> },
];

export default function TermsPage() {
  return <LegalPage title="Terms of use" path="/terms" changed="25 December 2026" intro="What you can expect from this website, and what it cannot promise." sections={sections} />;
}
