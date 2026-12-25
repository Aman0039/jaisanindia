"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BrochureDownload } from "./brochure-download";
import { Bar, barButton } from "./header-bar";
import { Logo } from "./logo";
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
  const hidden = useAwayFromTop(pathname === "/brochure");
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className={cn("pointer-events-none fixed inset-x-0 top-3 z-50 transition-transform duration-500 ease-soft *:pointer-events-auto focus-within:translate-y-0", hidden && !open && "-translate-y-[calc(100%+1rem)]")}>
      <Bar>
        <Link href="/" className="py-2"><Logo /><span className="sr-only">, home</span></Link>

        <MainNav isActive={isActive} />

        <div className="flex items-center gap-1.5">
          <BrochureDownload className={barButton} />
          <SampleLink className="max-sm:hidden" />
          <MobileMenu open={open} onOpenChange={setOpen} isActive={isActive} />
        </div>
      </Bar>
    </header>
  );
}
