import type { Shade } from "@/content/shades";
import { cn } from "@/lib/utils";

type ShadeRadioProps = { shade: Shade; group: string; checked: boolean; onChoose: (shade: Shade) => void; onHover?: (shade: Shade) => void; className?: string; style?: React.CSSProperties; children?: React.ReactNode };

/** One shade in a group. A native radio button, so arrow keys and screen readers work as people expect. */
export function ShadeRadio({ shade, group, checked, onChoose, onHover, className, style, children }: ShadeRadioProps) {
  return (
    <label
      onPointerEnter={onHover && ((e) => { if (e.pointerType === "mouse") onHover(shade); })}
      className={cn("group relative grid cursor-pointer place-items-center has-[:focus-visible]:z-20 has-[:focus-visible]:outline-2", className)}
      style={style}
    >
      <input type="radio" name={group} value={shade.code} checked={checked} onChange={() => onChoose(shade)} autoComplete="off" className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0" />
      <span className="sr-only">{shade.name}, {shade.code}</span>
      {children}
    </label>
  );
}
