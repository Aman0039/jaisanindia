import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Flame } from "@/components/company/flame";
import { addressLines, companies, mailHref, mapHref, telHref, whatsappHref } from "@/content/companies";
import { footerNav, isLive, legalNav, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="on-ink overflow-hidden">
      <div className="shell pt-20 md:pt-28">
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-12">
          <p className="display-lg max-w-[11ch] md:col-span-12 lg:col-span-6">{site.motto}</p>
          <div className="grid gap-x-8 gap-y-10 max-sm:grid-cols-2 sm:grid-cols-[1fr_1fr_1.4fr] md:col-span-12 lg:col-span-6 lg:pt-3">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-sm text-faint">{group.title}</h2>
                <ul className="mt-3">
                  {group.items.map((item) => <li key={item.href}><Link href={item.href} className="inline-block py-1.5 text-soft transition-colors hover:text-foreground">{item.label}</Link></li>)}
                </ul>
              </nav>
            ))}
            <div className="max-sm:col-span-2">
              <h2 className="text-sm text-faint">Works</h2>
              <address className="mt-4 text-soft not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className="link-draw mt-4 inline-block">Open the map<span className="sr-only">, opens in a new tab</span></a>
            </div>
          </div>
        </div>

        <ul aria-label="Group companies" className="mt-20 grid gap-y-12 md:mt-28 md:grid-cols-3 md:gap-x-4 lg:gap-x-8">
          {companies.map((c) => (
            <li key={c.id}>
              <Link href={c.path} className="inline-block rounded-lg"><Logo company={c.id} className="text-[1.25rem]" /></Link>
              <ul className="mt-6">
                <li><a href={telHref(c)} className="data display-sm inline-block py-1"><span className="sr-only">Call {c.name}, </span>{c.phone}</a></li>
                <li className="mt-1"><a href={mailHref(c)} className="inline-block py-1.5 break-all text-soft transition-colors hover:text-foreground">{c.email}</a></li>
                <li><a href={whatsappHref(c)} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-soft transition-colors hover:text-foreground">WhatsApp<span className="sr-only"> {c.name}, opens in a new tab</span></a></li>
              </ul>
            </li>
          ))}
        </ul>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-6 text-sm text-faint md:mt-20">
          <p>© {new Date().getFullYear()} {companies.map((c) => c.name).join(", ")}</p>
          {!isLive && <p>Product data and shades on this site are samples.</p>}
          <ul className="flex gap-6">{legalNav.map((item) => <li key={item.href}><Link href={item.href} className="inline-block py-2 hover:text-foreground">{item.label}</Link></li>)}</ul>
        </div>
      </div>
      <Flame className="pt-6 text-accent-text" />
    </footer>
  );
}
