import { marks } from "@/components/brand/marks";
import { cn } from "@/lib/utils";

/** One petal of the company's mark, standing on 0,0 and pointing up. It is 97 long. */
export const petal = "M0 0C-5 -24 -11 -52 -10.5 -86A10.5 10.5 0 0 1 10.5 -86C11 -52 5 -24 0 0Z";
export const petalTones = marks.swarajya.accents.map((a) => a.fill);

/** `open` runs from 0 (a closed bud) to 1. The fan always leans to the right, as it does in the mark. */
export const fanAngle = (i: number, open: number, turn = 60, count = 5) => +(turn + (i - (count - 1) / 2) * (1.6 + open * 25)).toFixed(2);

/** The five-petal fan. The point it opens from is the centre of the box, so place the box by that point. */
export function Fan({ open, turn, tones = petalTones, gap, className }: { open: number; turn?: number; tones?: readonly string[]; /** Colour of a thin line between petals. */ gap?: string; className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className={cn("pointer-events-none overflow-visible", className)}>
      {tones.map((tone, i) => <path key={i} d={petal} fill={tone} stroke={gap} strokeWidth={gap ? 2.5 : undefined} transform={`rotate(${fanAngle(i, open, turn, tones.length)})`} />)}
    </svg>
  );
}
