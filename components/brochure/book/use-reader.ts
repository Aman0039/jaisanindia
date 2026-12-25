"use client";
import { useEffect, useState, type RefObject } from "react";

/** Small screens: which full-height page fills most of the window. */
export function useReaderPage(book: RefObject<HTMLElement | null>, enabled: boolean) {
  const [page, setPage] = useState(0);
  useEffect(() => {
    if (!book.current || !enabled) return;
    const pages = Array.from(book.current.querySelectorAll<HTMLElement>(":scope > .bk-page"));
    const observer = new IntersectionObserver((entries) => {
      const middle = entries.find((entry) => entry.isIntersecting);
      if (middle) setPage(pages.indexOf(middle.target as HTMLElement));
    }, { rootMargin: "-50% 0px -50% 0px" });
    pages.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [book, enabled]);
  return page;
}

/** Glides to a neighbouring page; jumps to a distant one. */
export function scrollToPage(book: HTMLElement | null, page: number, instant: boolean) {
  const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  book?.querySelector(`:scope > [data-page="${page}"]`)?.scrollIntoView({ block: "start", behavior: still ? "instant" : "smooth" });
}
