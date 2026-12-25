"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Popover } from "radix-ui";
import { Mark } from "@/components/brand/mark";
import { groundOf } from "@/components/companies/field";
import { companyOfPage } from "@/components/companies/page-company";
import { Button } from "@/components/ui/button";
import { companies } from "@/content/companies";
import { cn } from "@/lib/utils";
import { panelClass, panelLink } from "./company-switcher";

/** Download mark whose arrow drops into the tray on hover. */
export function DownloadMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-5 overflow-visible", className)}>
      <path d="M12 3v12m-5-5 5 5 5-5" className="transition-transform duration-500 ease-soft group-hover/button:translate-y-[3px]" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

type Props = { withLabel?: boolean; className?: string; /** Runs when the visitor leaves for another page. */ onLeave?: () => void };

/** On a company's page or brochure this saves that company's PDF. Elsewhere it asks which of the three. */
export function BrochureDownload({ withLabel = false, className, onLeave }: Props) {
  const pathname = usePathname();
  const company = companyOfPage(pathname);
  const [openOn, setOpenOn] = useState("");
  const look = { variant: withLabel ? "outline" : "ghost", size: withLabel ? "lg" : "icon", className } as const;

  if (company) {
    const label = `Download the ${company.name} brochure (PDF)`;
    return (
      <Button asChild {...look}>
        <a href={company.brochure.pdf} download={company.brochure.fileName} aria-label={withLabel ? undefined : label} title={withLabel ? undefined : label}><DownloadMark />{withLabel && "Download the brochure"}</a>
      </Button>
    );
  }
  return (
    <Popover.Root open={openOn === pathname} onOpenChange={(open) => setOpenOn(open ? pathname : "")}>
      <Popover.Trigger asChild>
        <Button {...look} aria-label={withLabel ? undefined : "Download a brochure (PDF)"} title={withLabel ? undefined : "Download a brochure (PDF)"}><DownloadMark />{withLabel && "Download a brochure"}</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content aria-label="Choose a brochure to download" align={withLabel ? "start" : "end"} sideOffset={withLabel ? 10 : 18} collisionPadding={12} className={cn(panelClass, "w-[min(25rem,calc(100vw-1.5rem))] rounded-[1.75rem]")}>
          <ul>
            {companies.map((c) => (
              <li key={c.id}>
                <a href={c.brochure.pdf} download={c.brochure.fileName} onClick={() => setOpenOn("")} className="group/button flex items-center gap-4 rounded-[1.125rem] p-2.5 -outline-offset-2 transition-colors hover:bg-paper/10">
                  {/* A small cover in the company's colours. */}
                  <span style={groundOf(c)} className={cn("grid h-16 w-[3.4rem] shrink-0 place-items-center rounded-r-md rounded-l-[2px] transition-transform duration-500 ease-soft group-hover/button:-translate-y-0.5 group-hover/button:-rotate-3", c.id === "jaisan" && "ring-1 ring-line")}><Mark company={c.id} mono={c.id === "swarajya"} className="size-10" /></span>
                  <span className="min-w-0 flex-1 leading-snug"><span className="block font-medium">{c.name}</span><span className="text-sm text-soft">Save the PDF</span></span>
                  <DownloadMark className="mr-2 text-soft group-hover/button:text-foreground" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 border-t border-line pt-2"><Link href="/brochure" onClick={() => { setOpenOn(""); onLeave?.(); }} className={panelLink}>Read them on screen instead</Link></p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
