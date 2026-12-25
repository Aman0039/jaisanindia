import type { CompanyId } from "@/content/companies";
import { marks } from "./marks";

/** Gradients shared by every mark. They sit once in the layout, so a mark still draws when its neighbours are hidden or copied. */
export function BrandDefs() {
  return (
    <svg id="brand-defs" aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        {Object.entries(marks).map(([id, m]) => (
          <linearGradient key={id} id={`mark-${id}`} gradientUnits="userSpaceOnUse" x1="8" y1="6" x2="80" y2="92"><stop stopColor={m.from} /><stop offset="1" stopColor={m.to} /></linearGradient>
        ))}
      </defs>
    </svg>
  );
}

/** A company's mark. `mono` draws it in the text colour, for use on a field of colour. Size it with a class. */
export function Mark({ company, mono = false, className }: { company: CompanyId; mono?: boolean; className?: string }) {
  const m = marks[company];
  const main = mono ? "currentColor" : `url(#mark-${company})`;
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={className}>
      <path d={m.ring} fill={main} />
      <path d={m.letter} fill={main} stroke={main} strokeWidth={m.weight} strokeLinejoin="round" />
      {m.accents.map((a, i) => <path key={i} d={a.d} fill={mono ? "currentColor" : a.fill} />)}
    </svg>
  );
}
