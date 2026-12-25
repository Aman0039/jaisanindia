"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { firstPageOfSpread, folioOfSpread, pageCountOf, spreadOfPage } from "@/content/brochure";
import type { CompanyId } from "@/content/companies";
import { editions } from "@/content/editions";
import { ContentsPanel } from "./contents-panel";
import { PageTurner, type View } from "./page-turner";
import { Thickness } from "./thickness";
import { Toolbar } from "./toolbar";
import { useBrochureKeys } from "./use-brochure-keys";
import { useFullscreen } from "./use-fullscreen";
import { BOOK_QUERY, useMedia } from "./use-media";
import { usePageDrag } from "./use-page-drag";
import { scrollToPage, useReaderPage } from "./use-reader";

const CLOSED: View = { left: 0, right: 0, spread: 0 };
const focusPage = (book: HTMLElement | null, page: number) => book?.querySelector<HTMLElement>(`:scope > [data-page="${page}"]`)?.focus({ preventScroll: true });

/** One company's brochure. `edition` names it; `pages` are its pages in reading order. */
export function Book({ edition, pages }: { edition: CompanyId; pages: ReactNode[] }) {
  const { spreads, name } = editions[edition];
  const lastSpread = spreads.length - 1, pageCount = pageCountOf(spreads);
  const root = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const contentsButton = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const [view, setView] = useState(CLOSED);
  const [contentsOpen, setContentsOpen] = useState(false);
  const isBook = useMedia(BOOK_QUERY);
  const reduced = useReducedMotion() ?? false;
  const [turner] = useState(() => new PageTurner(lastSpread, setView));
  const readerPage = useReaderPage(book, !isBook);
  const { fullscreen, toggleFullscreen } = useFullscreen(root);
  const drag = usePageDrag(turner, isBook && !reduced);
  const spread = isBook ? view.spread : spreadOfPage(readerPage);

  const go = useCallback((target: number, focus = false) => {
    const to = Math.min(lastSpread, Math.max(0, target));
    const first = firstPageOfSpread(to);
    if (isBook) turner.go(to); else scrollToPage(book.current, first, true);
    if (focus) requestAnimationFrame(() => focusPage(book.current, first));
  }, [isBook, turner, lastSpread]);

  const step = useCallback((by: 1 | -1) => {
    if (isBook) go(turner.spread + by); else scrollToPage(book.current, readerPage + by, false);
  }, [isBook, go, turner, readerPage]);

  useBrochureKeys({ step, go, last: lastSpread, enabled: !contentsOpen });

  useEffect(() => {
    if (!isBook || !book.current) return;
    return turner.attach(book.current);
  }, [isBook, turner]);

  useEffect(() => { turner.setReduced(reduced); }, [reduced, turner]);

  // The page being left becomes inert, so focus moves on with the reader.
  useLayoutEffect(() => {
    if (isBook && document.activeElement?.closest<HTMLElement>(".bk-page")?.inert) focusPage(book.current, firstPageOfSpread(view.spread));
  }, [isBook, view.spread]);

  // Opens at the linked place without turning through the book. When the window changes between book and reader, for example
  // because a tablet was turned, the other layout opens at the same place. `settling` ignores what it reports until then.
  const spreadFromHash = useCallback(() => spreads.findIndex((s) => `#${s.id}` === window.location.hash), [spreads]);
  const place = useRef<number | null>(null);
  const settling = useRef(true);
  useEffect(() => {
    settling.current = true;
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      const at = place.current ?? Math.max(0, spreadFromHash());
      if (at > 0 || place.current !== null) { turner.jump(at); if (!isBook) scrollToPage(book.current, firstPageOfSpread(at), true); }
      place.current = at;
      timer = window.setTimeout(() => { settling.current = false; }, 250);
    });
    return () => { cancelAnimationFrame(frame); window.clearTimeout(timer); };
  }, [isBook, turner, spreadFromHash]);
  useEffect(() => {
    const onHash = () => { const at = spreadFromHash(); if (at >= 0) go(at); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [go, spreadFromHash]);
  const visited = useRef(false);
  useEffect(() => {
    if (settling.current) return;
    place.current = spread;
    if (spread > 0) visited.current = true;
    if (!visited.current) return;
    window.history.replaceState(window.history.state, "", `#${spreads[spread].id}`);
  }, [spread, spreads]);

  useEffect(() => {
    const onResize = () => turner.finishAll();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [turner]);

  // The closed book lies at an angle and follows the pointer slightly; it settles flat as it opens.
  const px = useSpring(0, { stiffness: 60, damping: 18 }), py = useSpring(0, { stiffness: 60, damping: 18 });
  const transform = useTransform([turner.closed, px, py], ([closed, x, y]: number[]) => {
    if (Math.abs(closed) < 0.001) return "none";
    const lean = Math.abs(closed);
    return `translateX(${-closed * 25}%) scale(${1 - lean * 0.07}) rotateX(${(13 - y * 5) * lean}deg) rotateY(${closed * -19 + x * 7 * lean}deg) rotateZ(${closed * 2.5}deg)`;
  });
  const shadowRight = useTransform(turner.closed, (c) => (1 - Math.max(0, -c)) ** 3);
  const shadowLeft = useTransform(turner.closed, (c) => (1 - Math.max(0, c)) ** 3);
  const onStageMove = (event: React.PointerEvent) => {
    if (reduced || event.pointerType !== "mouse" || turner.closed.get() === 0) return;
    px.set(event.clientX / window.innerWidth - 0.5);
    py.set(event.clientY / window.innerHeight - 0.5);
  };

  const onLinkClick = (event: React.MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    const at = spreads.findIndex((s) => `#${s.id}` === link?.getAttribute("href"));
    if (at >= 0) { event.preventDefault(); go(at, true); }
  };

  const label = isBook ? folioOfSpread(spread, spreads) : String(readerPage + 1);
  const read = view.right / lastSpread, readLeft = view.left / lastSpread;

  return (
    <div ref={root} className="bk" data-edition={edition} onPointerMove={onStageMove}>
      <div className="bk-stage">
        <motion.div ref={book} className="bk-book" style={{ "--bk-transform": transform } as unknown as CSSProperties} role="group" aria-roledescription="book" aria-label={`${name} brochure`} onClick={onLinkClick} {...drag}>
          <motion.div aria-hidden="true" className="bk-shadow" data-side="left" style={{ opacity: shadowLeft }} />
          <motion.div aria-hidden="true" className="bk-shadow" data-side="right" style={{ opacity: shadowRight }} />
          <Thickness closed={turner.closed} />
          <div aria-hidden="true" className="bk-board" data-side="left" style={{ visibility: view.left > 0 ? "visible" : "hidden" }} />
          <div aria-hidden="true" className="bk-board" data-side="right" style={{ visibility: view.right < lastSpread ? "visible" : "hidden" }} />
          <div aria-hidden="true" className="bk-block" data-side="left" style={{ visibility: view.left > 0 && view.left < lastSpread ? "visible" : "hidden", transform: `translateX(${-1 - readLeft * 6}px)` }} />
          <div aria-hidden="true" className="bk-block" data-side="right" style={{ visibility: view.right > 0 && view.right < lastSpread ? "visible" : "hidden", transform: `translateX(${1 + (1 - read) * 6}px)` }} />

          {pages.map((node, i) => {
            const of = spreadOfPage(i);
            const left = i % 2 === 1;
            const shown = left ? view.left === of : view.right === of;
            const item = spreads[of];
            return (
              <section
                key={i}
                id={firstPageOfSpread(of) === i ? item.id : undefined}
                data-page={i}
                data-side={left ? "left" : "right"}
                data-show={shown || (of === view.spread ? "held" : false)}
                data-near={shown || Math.abs(view.spread - of) <= 1}
                data-cover={i === 0 ? "front" : i === pageCount - 1 ? "back" : undefined}
                inert={isBook && of !== view.spread ? true : undefined}
                tabIndex={-1}
                aria-label={`Page ${i + 1}, ${item.title}`}
                className="bk-page"
              >
                {node}
              </section>
            );
          })}

          <div aria-hidden="true" className="bk-cast" data-side="left" />
          <div aria-hidden="true" className="bk-cast" data-side="right" />
          {isBook && !reduced && spread > 0 && <div aria-hidden="true" className="bk-zone" data-side="left" />}
          {isBook && !reduced && spread < lastSpread && <div aria-hidden="true" className="bk-zone" data-side="right" />}
        </motion.div>
      </div>

      <Toolbar
        edition={edition}
        spread={spread} label={label} fullscreen={fullscreen} contentsButton={contentsButton}
        canBack={isBook ? spread > 0 : readerPage > 0} canForward={isBook ? spread < lastSpread : readerPage < pageCount - 1}
        onStep={step} onGo={go} onContents={() => setContentsOpen(true)} onFullscreen={toggleFullscreen}
      />
      <p role="status" className="sr-only">{`${isBook && spread > 0 && spread < lastSpread ? "Pages" : "Page"} ${label} of ${pageCount}: ${spreads[spread].title}`}</p>
      <div ref={setPanel} />
      <ContentsPanel spreads={spreads} open={contentsOpen} onOpenChange={setContentsOpen} spread={spread} onGo={(to) => go(to, true)} onDismissed={() => contentsButton.current?.focus({ preventScroll: true })} container={panel} />
    </div>
  );
}
