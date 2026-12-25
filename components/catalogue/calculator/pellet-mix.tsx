import { memo } from "react";

const COLUMNS = 40, ROWS = 10;
const TOTAL = COLUMNS * ROWS;

/** Small seeded generator: the scatter must be the same on the server and in the browser. */
function seeded(seed: number) {
  let state = seed;
  return () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
}
const random = seeded(2010);
const pellets = Array.from({ length: TOTAL }, (_, i) => ({
  x: (i % COLUMNS) * 20 + 10 + Math.round(random() * 6 - 3),
  y: Math.floor(i / COLUMNS) * 20 + 10 + Math.round(random() * 6 - 3),
  turn: Math.round(random() * 180),
  order: random(),
}));
const rank = new Map([...pellets].sort((a, b) => a.order - b.order).map((pellet, i) => [pellet, i]));

/** The mix in the hopper, to scale: each pellet stands for 0.25% of the weight. */
export const PelletMix = memo(function PelletMix({ coloured, className }: { coloured: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${COLUMNS * 20} ${ROWS * 20}`} aria-hidden="true" className={className}>
      {pellets.map((pellet, i) => {
        const on = (rank.get(pellet) ?? 0) < coloured;
        return <rect key={i} x={pellet.x - 7} y={pellet.y - 5} width="14" height="10" rx="4.5" transform={`rotate(${pellet.turn} ${pellet.x} ${pellet.y})`} className={`transition-[fill] duration-500 ${on ? "fill-accent-text" : "fill-foreground/14"}`} />;
      })}
    </svg>
  );
});
export const pelletsFor = (dosage: number) => Math.max(1, Math.round((dosage / 100) * TOTAL));
