"use client";
import "@/components/companies/companies.css";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { Mark } from "@/components/brand/mark";
import { Accents, groundOf } from "@/components/companies/field";
import { companies, type Company, type CompanyId } from "@/content/companies";
import { cn } from "@/lib/utils";

export const panelClass = "site-panel on-ink z-[70] max-h-(--radix-popover-content-available-height) overflow-y-auto overscroll-contain border border-line p-2.5 outline-none";
/** Text links at the foot of a panel. */
export const panelLink = "inline-flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] text-soft transition-colors hover:bg-paper/10 hover:text-foreground";

/** Where the big petals or dots sit on a card. */
const place: Record<CompanyId, string> = { jaisan: "-right-3 -bottom-4 h-32", swarajya: "-right-4 -bottom-8 h-44", parashar: "-right-1 -bottom-14 h-60" };

function Card({ company: c, current, onPick }: { company: Company; current: boolean; onPick: () => void }) {
  return (
    <Link href={c.path} onClick={onPick} aria-current={current ? "page" : undefined} style={groundOf(c)} className={cn("group relative flex min-h-24 items-center gap-3.5 overflow-hidden rounded-[1.375rem] p-4 -outline-offset-4 sm:h-76 sm:flex-col sm:items-start sm:gap-3.5 sm:p-5", c.id === "jaisan" && "ring-1 ring-line ring-inset")}>
      <Accents company={c.id} className={cn("absolute transition-transform duration-700 ease-soft group-hover:scale-110 max-sm:hidden", c.id === "parashar" ? "origin-left" : "origin-bottom-left", place[c.id])} />
      <Mark company={c.id} mono={c.id === "swarajya"} className="size-12 shrink-0" />
      <span className="relative min-w-0 max-sm:mr-[5.75rem] sm:max-w-[9.5rem]">
        <span className="block font-display text-[1.5rem] sm:text-[1.75rem] leading-[0.95] tracking-[-0.03em]">{c.short}</span>{" "}
        <span className="mt-1.5 block text-sm leading-tight font-medium">{c.tail}</span>{" "}
      </span>{" "}
      <span className="relative mt-auto max-w-[6.75rem] text-sm leading-snug text-soft max-sm:hidden">{current ? "You are here" : c.line}</span>
    </Link>
  );
}

/** Small control beside the logo. It opens a panel with the three companies: their pages and their brochures. */
export function CompanySwitcher({ current, open, onOpenChange, children }: { current: Company | undefined; open: boolean; onOpenChange: (open: boolean) => void; /** The logo, which stays a plain link home. */ children: React.ReactNode }) {
  const close = () => onOpenChange(false);
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Anchor asChild>
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          {children}
          <Popover.Trigger asChild>
            <button type="button" aria-label="Choose a company" title="Choose a company" className="group relative grid size-8 shrink-0 place-items-center rounded-full border border-line text-soft transition-colors duration-300 before:absolute before:-inset-1.5 hover:bg-paper hover:text-ink data-[state=open]:bg-paper data-[state=open]:text-ink">
              <ChevronDown aria-hidden="true" strokeWidth={2} className="size-4 transition-transform duration-500 ease-soft group-data-[state=open]:rotate-180" />
            </button>
          </Popover.Trigger>
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content aria-label="The three companies" align="start" alignOffset={-20} sideOffset={16} collisionPadding={12} className={cn(panelClass, "w-[min(47rem,calc(100vw-1.5rem))] rounded-[2rem]")}>
          <ul className="grid gap-2 sm:grid-cols-3">
            {companies.map((c) => (
              <li key={c.id} className="relative grid">
                <Card company={c} current={c.id === current?.id} onPick={close} />
                <Link href={c.brochure.path} onClick={close} className="inline-flex min-h-11 items-center justify-self-start rounded-full px-4 text-[0.9375rem] transition-colors max-sm:absolute max-sm:px-3.5 max-sm:top-1/2 max-sm:right-3 max-sm:-translate-y-1/2 max-sm:border max-sm:border-(--phone) max-sm:text-sm max-sm:text-(--phone) sm:text-soft sm:hover:bg-paper/10 sm:hover:text-foreground" style={{ "--phone": groundOf(c).color } as React.CSSProperties}><span className="sm:hidden">Brochure</span><span className="max-sm:hidden">Read the brochure</span><span className="sr-only"> of {c.name}</span></Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex flex-wrap border-t border-line pt-2">
            <Link href="/" onClick={close} className={panelLink}>Home page</Link>
            <Link href="/brochure" onClick={close} className={panelLink}>All brochures</Link>
            <Link href="/contact" onClick={close} className={panelLink}>Contact</Link>
          </p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
