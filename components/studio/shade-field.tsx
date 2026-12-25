"use client";
import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { deltaE, hexToLab } from "@/lib/color";
import { useShortlist } from "@/lib/shortlist";
import { cn } from "@/lib/utils";
import { ShadeTile } from "./shade-tile";
import { useStudio } from "./studio-context";

const ease = [0.22, 1, 0.36, 1] as const;

/** Index of the tile straight above or below, whatever the current number of columns. */
function verticalNeighbour(tiles: HTMLElement[], from: number, direction: 1 | -1) {
  const here = tiles[from].getBoundingClientRect();
  let best = from, bestScore = Infinity;
  tiles.forEach((tile, i) => {
    const box = tile.getBoundingClientRect();
    const down = (box.top - here.top) * direction;
    if (down < here.height / 2) return;
    const score = down * 10 + Math.abs(box.left - here.left);
    if (score < bestScore) { best = i; bestScore = score; }
  });
  return best;
}

export function ShadeField() {
  const { results, sort, target, openShade, toggleSaved } = useStudio();
  const saved = useShortlist();
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState("");
  const current = results.some((s) => s.code === active) ? active : results[0]?.code;
  const order = results.map((s) => s.code).join();
  const targetLab = sort === "match" ? hexToLab(target) : null;
  const onActive = useCallback((code: string) => setActive(code), []);

  // One tab stop for the field: arrow keys move, Tab leaves.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const tiles = Array.from(list.current?.querySelectorAll<HTMLElement>("[data-shade]") ?? []).filter((t) => results.some((s) => s.code === t.dataset.shade));
    const from = tiles.findIndex((t) => t === document.activeElement);
    if (from < 0) return;
    const moves: Record<string, () => number> = {
      ArrowRight: () => Math.min(from + 1, tiles.length - 1), ArrowLeft: () => Math.max(from - 1, 0), Home: () => 0, End: () => tiles.length - 1,
      ArrowDown: () => verticalNeighbour(tiles, from, 1), ArrowUp: () => verticalNeighbour(tiles, from, -1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    tiles[move()].focus();
  };

  const few = results.length <= 12;
  return (
    <ul ref={list} onKeyDown={onKeyDown} aria-label="Shades. Use the arrow keys to move between them." className={cn("relative grid overflow-x-clip", few ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-10")}>
      <AnimatePresence initial={false} mode="popLayout">
        {results.map((shade) => (
          <motion.li key={shade.code} layout="position" layoutDependency={order} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.5, ease, opacity: { duration: 0.3 } }} className="relative hover:z-10 has-[:focus-visible]:z-20">
            <ShadeTile shade={shade} tabbable={shade.code === current} saved={saved.includes(shade.code)} difference={targetLab ? deltaE(targetLab, shade.lab) : undefined} onOpen={openShade} onSave={toggleSaved} onActive={onActive} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
