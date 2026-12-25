import { cn } from "@/lib/utils";
import { Sheet } from "../../pages/parts";
import { Fan } from "./fan";

const LAST = 28;
const oneInk = Array<string>(5).fill("currentColor");

/** A page of this edition. The small fan beside each right-hand page number opens a little with every leaf, so the book works as a flip book. */
export function Page({ folio, mono, className, children }: { folio: number; mono?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <Sheet folio={folio} className={cn("overflow-hidden", className)}>
      {children}
      {folio % 2 === 1 && <Fan open={folio / LAST} tones={mono ? oneInk : undefined} gap="var(--background)" className="absolute right-20 bottom-0.5 size-17" />}
    </Sheet>
  );
}

/** "Sample data" and other small print that has to stay with the figures. */
export const Note = ({ className, children }: { className?: string; children: React.ReactNode }) => <p className={cn("text-xs leading-normal text-faint", className)}>{children}</p>;

export const Facts = ({ items, className }: { items: readonly { label: string; value: string }[]; className?: string }) => (
  <dl className={cn("grid gap-x-8 gap-y-4", className)}>
    {items.map((s) => <div key={s.label} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-xs leading-tight text-faint">{s.label}</dt><dd className="data font-display text-xl leading-tight tracking-[-0.01em]">{s.value}</dd></div>)}
  </dl>
);

export const spec = (specs: { label: string; value: string }[], label: string) => specs.find((s) => s.label === label)!;
