"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Dialog } from "radix-ui";
import { mainNav, site } from "@/content/site";
import { BrochureDownload } from "./brochure-download";
import { Bar, barButton } from "./header-bar";
import { Logo } from "./logo";
import { SampleLink } from "./sample-link";

/** Two lines that cross into a close mark. The movement is in globals.css under "Mobile menu". */
const MenuLines = ({ closing = false }: { closing?: boolean }) => <span aria-hidden="true" data-closing={closing || undefined} className="menu-lines"><span /><span /></span>;

const after = (seconds: number) => ({ animationDelay: `${seconds}s` });

type MobileMenuProps = { open: boolean; onOpenChange: (open: boolean) => void; isActive: (href: string) => boolean };

export function MobileMenu({ open, onOpenChange, isActive }: MobileMenuProps) {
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
              <Link href="/" onClick={close} className="py-2"><Logo /><span className="sr-only">, home</span></Link>
              <Dialog.Close asChild><button type="button" aria-label="Close menu" className={barButton}><MenuLines closing /></button></Dialog.Close>
            </Bar>
          </div>
          <nav aria-label="Mobile" className="shell flex flex-1 flex-col justify-between gap-8 pt-4 pb-8 sm:px-12">
            <ul>
              {mainNav.map((item, i) => (
                <li key={item.href} style={after(0.12 + i * 0.06)} className="menu-rise border-b border-line">
                  <Link href={item.href} onClick={close} aria-current={isActive(item.href) ? "page" : undefined} className="group flex items-center justify-between gap-6 py-[clamp(0.75rem,2.1svh,1.25rem)]">
                    <span className="font-display text-[clamp(2.25rem,10.5vw,3.5rem)] leading-[1.05] tracking-[-0.035em] transition-transform duration-500 ease-soft group-hover:translate-x-1.5 group-aria-[current=page]:font-display-italic group-aria-[current=page]:text-accent-text">{item.label}</span>
                    {/* The arrow draws itself in and reaches forward on hover. */}
                    <svg viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" className="h-4 w-11 shrink-0 text-accent-text transition-transform duration-500 ease-soft group-hover:translate-x-2 group-active:translate-x-2">
                      <path pathLength={1} d="M0 8h42M35 1.5 42 8l-7 6.5" style={after(0.3 + i * 0.06)} className="menu-draw" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
            <div style={after(0.45)} className="menu-rise flex flex-col items-start gap-3">
              <SampleLink large onClick={close} />
              <BrochureDownload withLabel />
              <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-soft">
                <Link href="/contact" onClick={close} className="py-2 underline underline-offset-4">Contact us</Link>
                <a href={site.contact.phoneHref} className="data py-2">{site.contact.phone}</a>
              </p>
            </div>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
