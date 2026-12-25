"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { mainNav } from "@/content/site";

/** One highlight rests on the current page and glides to whatever the pointer or keyboard is on. */
export function MainNav({ isActive }: { isActive: (href: string) => boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const glow = useRef<HTMLLIElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const lit = hovered ?? mainNav.find((item) => isActive(item.href))?.href ?? "";

  useLayoutEffect(() => {
    const ul = list.current, el = glow.current;
    if (!ul || !el) return;
    const place = () => {
      const target = ul.querySelector<HTMLElement>(`[data-nav="${lit}"]`);
      if (target) { el.style.width = `${target.offsetWidth}px`; el.style.transform = `translateX(${target.offsetLeft}px)`; }
      el.style.opacity = target ? "1" : "0";
    };
    place();
    // Item widths change when the web font arrives.
    const observer = new ResizeObserver(place);
    observer.observe(ul);
    return () => observer.disconnect();
  }, [lit]);

  return (
    <nav aria-label="Main" className="hidden lg:block" onPointerLeave={() => setHovered(null)}>
      <ul ref={list} className="relative flex items-center">
        <li ref={glow} aria-hidden="true" role="presentation" className="absolute inset-y-0 left-0 rounded-full bg-paper/12 opacity-0 transition-[transform,width,opacity] duration-400 ease-soft" />
        {mainNav.map((item) => (
          <li key={item.href} data-nav={item.href} className="relative" onPointerEnter={() => setHovered(item.href)}>
            <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className="flex h-11 items-center gap-2 rounded-full px-3 text-[0.9375rem] xl:px-4 text-soft transition-colors hover:text-foreground aria-[current=page]:text-foreground">
              {isActive(item.href) && <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-text" />}
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
