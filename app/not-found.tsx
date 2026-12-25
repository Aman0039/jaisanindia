import type { Metadata } from "next";
import Link from "next/link";
import { mainNav } from "@/content/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

const links = [...mainNav.filter((item) => item.href !== "/about"), { label: "Contact", href: "/contact" }];

export default function NotFound() {
  return (
    <section className="on-pigment mt-[var(--header-h)]">
      <div className="shell grid min-h-[calc(100svh-var(--header-h))] content-between gap-16 py-12 md:py-16 lg:grid-cols-12 lg:content-stretch lg:items-end">
        <div className="lg:col-span-8 lg:self-start">
          <h1 className="display-lg max-w-[12ch]">We have no match for that page.</h1>
          <p className="mt-8 max-w-[44ch] text-lg">The address may be misspelt, or the page may have moved. One of these is probably what you were after.</p>
        </div>
        <nav aria-label="Suggested pages" className="lg:col-span-4">
          <ul className="border-b border-line">
            {links.map((item) => <li key={item.href} className="border-t border-line"><Link href={item.href} className="display-sm block py-3 transition-transform duration-300 ease-soft hover:translate-x-2">{item.label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </section>
  );
}
