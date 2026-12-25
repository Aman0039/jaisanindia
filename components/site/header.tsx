"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { companyOfPage } from "@/components/companies/page-company";
import { cn } from "@/lib/utils";
import { BarLogo } from "./bar-logo";
import { BrochureDownload } from "./brochure-download";
import { CompanySwitcher } from "./company-switcher";
import { Bar, barButton } from "./header-bar";
import { MainNav } from "./main-nav";
import { MobileMenu } from "./mobile-menu";
import { SampleLink } from "./sample-link";

/** Brochure pages fill the whole screen, so there the bar rests at the top of the page and stays out of the way of reading. */
function useAwayFromTop(enabled: boolean) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const onScroll = () => setAway(window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);
  return enabled && away;
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Kept as the page it was opened on, so going anywhere else closes it.
  const [choosingOn, setChoosingOn] = useState("");
  const choosing = choosingOn === pathname, company = companyOfPage(pathname);
  const hidden = useAwayFromTop(/^\/brochure\/./.test(pathname));
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className={cn("pointer-events-none fixed inset-x-0 top-3 z-50 transition-transform duration-500 ease-soft *:pointer-events-auto focus-within:translate-y-0", hidden && !open && !choosing && "-translate-y-[calc(100%+1rem)]")}>
      <Bar>
        <CompanySwitcher current={company} open={choosing} onOpenChange={(next) => setChoosingOn(next ? pathname : "")}><BarLogo company={company} /></CompanySwitcher>

        <MainNav isActive={isActive} />

        <div className="flex items-center gap-1.5">
          <BrochureDownload className={`${barButton} max-[20rem]:hidden`} />
          <SampleLink className="max-sm:hidden" />
          <MobileMenu open={open} onOpenChange={setOpen} isActive={isActive} />
        </div>
      </Bar>
    </header>
  );
}
