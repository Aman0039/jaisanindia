import Link from "next/link";
import { footerNav, isLive, legalNav, site } from "@/content/site";

export function Footer() {
  const { address, phone, phoneHref, salesEmail, hours } = site.contact;
  return (
    <footer className="on-ink overflow-hidden">
      <div className="shell grid gap-12 pt-20 pb-16 md:grid-cols-12 md:pt-28">
        <div className="md:col-span-5">
          <p className="display-sm max-w-[18ch]">Send us a colour. We will send it back as a pellet.</p>
          <a href={`mailto:${salesEmail}`} className="link-draw mt-8 inline-block text-lg">{salesEmail}</a>
          <br />
          <a href={phoneHref} className="link-draw data mt-3 inline-block text-lg">{phone}</a>
        </div>
        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title} className="md:col-span-2">
            <h2 className="text-sm text-faint">{group.title}</h2>
            <ul className="mt-4">
              {group.items.map((item) => <li key={item.href}><Link href={item.href} className="inline-block py-1.5 text-soft transition-colors hover:text-foreground">{item.label}</Link></li>)}
            </ul>
          </nav>
        ))}
        <div className="md:col-span-3">
          <h2 className="text-sm text-faint">Works and laboratory</h2>
          <address className="mt-5 text-soft not-italic">{address.street}<br />{address.city} {address.postalCode}<br />{address.region}, {address.countryName}</address>
          <p className="mt-4 text-soft">{hours}</p>
        </div>
      </div>

      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-6 text-sm text-faint">
          <p>© {new Date().getFullYear()} {site.name}</p>
          {!isLive && <p>Demo site. Company details, figures and certificates are samples.</p>}
          <ul className="flex gap-6">{legalNav.map((item) => <li key={item.href}><Link href={item.href} className="py-2 hover:text-foreground">{item.label}</Link></li>)}</ul>
        </div>
      </div>

      {/* The brand mark, cropped by the page edge and filled with the chosen pigment. */}
      <p aria-hidden="true" lang="mr" className="-mb-[0.22em] text-center font-deva text-[27vw] leading-[1.15] whitespace-nowrap text-pigment select-none">{site.devanagari}</p>
    </footer>
  );
}
