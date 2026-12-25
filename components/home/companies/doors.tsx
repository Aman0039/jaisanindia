"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { Mark } from "@/components/brand/mark";
import { toneVars } from "@/components/catalogue/tone";
import { Button } from "@/components/ui/button";
import { companies, telHref, whatsappHref, type Company, type CompanyId } from "@/content/companies";
import { cn } from "@/lib/utils";
import { DoorArt } from "./art";
import styles from "./doors.module.css";

const WIDE = "(min-width: 64rem) and (scripting: enabled)";
const subscribe = (change: () => void) => { const q = window.matchMedia(WIDE); q.addEventListener("change", change); return () => q.removeEventListener("change", change); };

/** Each company keeps its own colours here, whatever pigment the visitor has picked. */
const ground: Record<CompanyId, CSSProperties> = {
  jaisan: {},
  swarajya: { "--background": "#f6ead4" } as CSSProperties,
  parashar: { "--background": "#ffffff" } as CSSProperties,
};

function Details({ company }: { company: Company }) {
  const textLink = "inline-flex min-h-11 items-center gap-2.5 font-medium";
  return (
    <div className={styles.details}>
      <p className="display-sm max-w-[20ch]">{company.line}</p>
      <p className="mt-3 max-w-[34ch] text-soft">{company.intro}</p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Button asChild size="lg" variant="pigment" className="max-sm:px-5"><Link href={company.path}>{company.id === "jaisan" ? "About" : "Visit"} {company.short}<span className="sr-only"> {company.tail}</span></Link></Button>
        <Button asChild size="lg" variant="outline" className="bg-background max-sm:px-5"><Link href={company.brochure.path}>Open the brochure<span className="sr-only"> of {company.name}</span></Link></Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-7">
        <a href={whatsappHref(company)} target="_blank" rel="noopener noreferrer" className={textLink}><MessageCircle aria-hidden="true" strokeWidth={1.75} className="size-5" /><span className="link-draw">WhatsApp</span><span className="sr-only"> {company.name}, opens in a new tab</span></a>
        <a href={telHref(company)} className={textLink}><Phone aria-hidden="true" strokeWidth={1.75} className="size-5" /><span className="sr-only">Call {company.name}, </span><span className="link-draw data">{company.phone}</span></a>
      </div>
    </div>
  );
}

/**
 * Three sliding panels. Every panel is as wide as an open one and lies over the one before it,
 * so opening only moves panels sideways and nothing is laid out again. Narrow screens stack them, all open.
 */
export function Doors() {
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
  const [open, setOpen] = useState<CompanyId | "none">("jaisan");

  // While still below the fold the three stand equal; the lead company opens as they come into view.
  useEffect(() => {
    const el = root.current;
    if (!el || !wide) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.4) { setOpen((now) => (now === "none" ? "jaisan" : now)); observer.disconnect(); }
      else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) setOpen("none");
    }, { threshold: [0, 0.4] });
    observer.observe(el);
    return () => { observer.disconnect(); window.clearTimeout(timer.current); };
  }, [wide]);

  const show = (id: CompanyId) => { window.clearTimeout(timer.current); setOpen(id); };
  // A short wait, so panels do not fly open while the page scrolls under the pointer.
  const point = (id: CompanyId) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(id), 110); };

  return (
    <div ref={root} className={styles.doors} data-open={open} onPointerLeave={() => window.clearTimeout(timer.current)}>
      {companies.map((c) => {
        const active = open === c.id;
        const name = <><span className={styles.short}>{c.short}</span> <span className={styles.tail}>{c.tail}</span></>;
        return (
          <article
            key={c.id} data-door={c.id} data-active={active} className={cn(styles.door, c.id === "jaisan" && "on-ink")} style={{ ...toneVars(c.colour), ...ground[c.id] }}
            onPointerEnter={(e) => { if (wide && e.pointerType === "mouse") point(c.id); }}
          >
            <DoorArt company={c.id} />
            <div className={styles.head}>
              <Mark company={c.id} className="size-14 lg:size-16" />
              <h3 className={styles.name}>
                {wide ? <button type="button" aria-expanded={active} aria-controls={`door-${c.id}`} onClick={() => show(c.id)} onFocus={() => show(c.id)} className={styles.handle}>{name}</button> : name}
              </h3>
            </div>
            <div id={`door-${c.id}`} className={styles.body}><Details company={c} /></div>
          </article>
        );
      })}
    </div>
  );
}
