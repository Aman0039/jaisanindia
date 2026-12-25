"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Dialog } from "radix-ui";
import { Mark } from "@/components/brand/mark";
import { groundOf } from "@/components/companies/field";
import { companyOfPage } from "@/components/companies/page-company";
import { companies, leadCompany, telHref } from "@/content/companies";
import { mainNav } from "@/content/site";
import { cn } from "@/lib/utils";
import { BarLogo } from "./bar-logo";
import { BrochureDownload } from "./brochure-download";
import { Bar, barButton } from "./header-bar";
import { SampleLink } from "./sample-link";

/** Two lines that cross into a close mark. The movement is in globals.css under "Mobile menu". */
const MenuLines = ({ closing = false }: { closing?: boolean }) => <span aria-hidden="true" data-closing={closing || undefined} className="menu-lines"><span /><span /></span>;

const after = (seconds: number) => ({ animationDelay: `${seconds}s` });

type MobileMenuProps = { open: boolean; onOpenChange: (open: boolean) => void; isActive: (href: string) => boolean };

export function MobileMenu({ open, onOpenChange, isActive }: MobileMenuProps) {
  const company = companyOfPage(usePathname());
  // The menu belongs to small screens; turning a tablet or widening the window puts it away.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => { if (wide.matches) onOpenChange(false); };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [onOpenChange]);

  const close = () => onOpenChange(false);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild><button type="button" aria-label="Open menu" className={`${barButton} lg:hidden`}><MenuLines /></button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content aria-describedby={undefined} className="menu-panel on-ink fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain outline-none">
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="sticky top-0 z-10 bg-ink pt-3 pb-2">
            <Bar>
              <BarLogo company={company} onClick={close} />
              <Dialog.Close asChild><button type="button" aria-label="Close menu" className={barButton}><MenuLines closing /></button></Dialog.Close>
            </Bar>
          </div>
          <nav aria-label="Mobile" className="shell flex flex-1 flex-col justify-between gap-8 pt-4 pb-8 sm:px-12">
            <ul>
              {mainNav.map((item, i) => (
                <li key={item.href} style={after(0.12 + i * 0.06)} className="menu-rise border-b border-line">
                  <Link href={item.href} onClick={close} aria-current={isActive(item.href) ? "page" : undefined} className="group flex items-center justify-between gap-6 py-[clamp(0.625rem,1.7svh,1.125rem)]">
                    <span className="font-display text-[clamp(2rem,9.5vw,3.25rem)] leading-[1.05] tracking-[-0.035em] transition-transform duration-500 ease-soft group-hover:translate-x-1.5 group-aria-[current=page]:font-display-italic group-aria-[current=page]:text-accent-text">{item.label}</span>
                    {/* The arrow draws itself in and reaches forward on hover. */}
                    <svg viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" className="h-4 w-11 shrink-0 text-accent-text transition-transform duration-500 ease-soft group-hover:translate-x-2 group-active:translate-x-2">
                      <path pathLength={1} d="M0 8h42M35 1.5 42 8l-7 6.5" style={after(0.3 + i * 0.06)} className="menu-draw" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
            <section aria-label="The three companies" style={after(0.4)} className="menu-rise">
              <ul className="grid grid-cols-3 gap-2">
                {companies.map((c) => (
                  <li key={c.id} className="grid">
                    <Link href={c.path} onClick={close} aria-current={c.id === company?.id ? "page" : undefined} style={groundOf(c)} className={cn("flex min-h-32 flex-col justify-between gap-3 rounded-2xl p-3 outline-offset-2 sm:p-4", c.id === "jaisan" && "ring-1 ring-line ring-inset", "aria-[current=page]:outline-2 aria-[current=page]:outline-paper")}>
                      <Mark company={c.id} mono={c.id === "swarajya"} className="size-11" />
                      <span><span className="block font-display text-[1.375rem] leading-none tracking-[-0.03em]">{c.short}</span> <span className="mt-1 block text-xs leading-tight font-medium">{c.tail}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <div style={after(0.45)} className="menu-rise flex flex-col items-start gap-3">
              <SampleLink large onClick={close} />
              <BrochureDownload withLabel onLeave={close} />
              <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-soft">
                <Link href="/contact" onClick={close} className="py-2 underline underline-offset-4">Contact us</Link>
                <a href={telHref(company ?? leadCompany)} className="data py-2">{(company ?? leadCompany).phone}</a>
              </p>
            </div>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
