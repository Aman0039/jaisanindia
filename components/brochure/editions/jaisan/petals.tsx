import { marks } from "@/components/brand/marks";
import { cn } from "@/lib/utils";

export const petals = marks.jaisan.accents;
/** Where the three petals of the mark meet. */
const MEET = { x: 57.9, y: 53 };
const about = (s: number) => `translate(${(MEET.x * (1 - s)).toFixed(2)} ${(MEET.y * (1 - s)).toFixed(2)}) scale(${s.toFixed(3)})`;
const range = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

type LinesProps = { from: number; to: number; step: number; className?: string };

/** The outline of the three petals, repeated outwards from the point where they meet, like the engraving on a watch dial. */
export function PetalLines({ from, to, step, className }: LinesProps) {
  return <>{range(from, to, step).map((s) => <g key={s} transform={about(s)}>{petals.map((p) => <path key={p.d} d={p.d} className={cn("jx-line", className)} />)}</g>)}</>;
}

/** The petals of the logo, blown up until they run off the sheet. `viewBox` chooses the crop. */
export function PetalField({ viewBox, align = "xMinYMax", className }: { viewBox: string; align?: string; className?: string }) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio={`${align} slice`} aria-hidden="true" className={cn("absolute inset-0 size-full", className)}>
      <PetalLines from={1.09} to={1.36} step={0.09} />
      {petals.map((p) => <path key={p.d} d={p.d} fill={p.fill} />)}
      <PetalLines from={0.1} to={0.94} step={0.07} className="stroke-(--jx-black) opacity-45" />
    </svg>
  );
}

/** The first petal as a window for a picture. */
export const petalWindow = "polygon(0.6% 100%,0.2% 92%,0% 84%,0.2% 76%,0.9% 68%,2.2% 60%,4.2% 52%,7% 44.1%,10.8% 36.4%,15.6% 28.8%,21.4% 21.3%,28.3% 14.2%,35.9% 7.2%,41.3% 4.3%,47.7% 2.1%,54.9% 0.6%,62.5% 0%,70.2% 0.3%,77.6% 1.4%,84.4% 3.2%,90.3% 5.8%,94.9% 9%,98.2% 12.7%,99.8% 16.6%,99.8% 20.6%,98.1% 24.5%,93.8% 32.2%,88.5% 39.7%,82.2% 47%,74.9% 54.1%,66.8% 60.9%,57.9% 67.5%,48.4% 73.8%,38.4% 79.9%,27.9% 85.8%,17.2% 91.6%)";
