import { marks } from "@/components/brand/marks";
import { cn } from "@/lib/utils";
import styles from "./flame.module.css";

/** The Jaisan mark turned upright: three petals, one for each company, rising out of the crescent. Drawn in the text colour and cropped by its box. */
export function Flame({ className, viewBox = "3 3 90 31" }: { className?: string; viewBox?: string }) {
  const { ring, accents } = marks.jaisan;
  return (
    <div aria-hidden="true" className={cn(styles.box, className)}>
      <svg viewBox={viewBox} fill="currentColor" className="block w-full max-md:-ml-[42%] max-md:w-[160%] max-md:max-w-none">
        <g transform="rotate(-62 48 48)">
          <path d={ring} />
          {accents.map((a) => <path key={a.fill} d={a.d} className={styles.petal} />)}
        </g>
      </svg>
    </div>
  );
}
