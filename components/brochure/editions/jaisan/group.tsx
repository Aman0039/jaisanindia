"use client";
import { Mark } from "@/components/brand/mark";
import { marks } from "@/components/brand/marks";
import { companies, getCompany, mailHref, telHref, whatsappHref } from "@/content/companies";
import { cn } from "@/lib/utils";
import { choose, useChosen } from "./group-store";

const petals = marks.jaisan.accents;
/** Drawing area. Each leader runs from a petal to its name. */
const BOX = { x: 55, y: 18.2, w: 58, h: 45.6 };
const leaders = [{ from: 69, y: 23.4 }, { from: 87, y: 36 }, { from: 90.5, y: 57 }];

/** One petal per company. Choosing one brings its name forward and marks its panel on the facing page. */
export function PetalPicker() {
  const chosen = useChosen(), company = getCompany(chosen);
  return (
    <>
      <div className="relative my-auto" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}>
        <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} aria-hidden="true" className="absolute inset-0 size-full">
          {companies.map((c, i) => {
            const on = c.id === chosen, { from, y } = leaders[i];
            return (
              <g key={c.id} onClick={() => choose(c.id)} className="cursor-pointer">
                <path d={petals[i].d} fill={c.colour} className={cn("jx-petal jx-fade hover:opacity-70", on ? "opacity-100" : "opacity-30")} />
                <path d={petals[i].d} className="jx-line" />
                <path d={`M${from} ${y}H94`} className="jx-line" />
                <circle cx={from} cy={y} r=".55" className="jx-dot" fill={on ? "var(--jx-black)" : "var(--jx-metal)"} />
              </g>
            );
          })}
        </svg>
        {companies.map((c, i) => (
          <button key={c.id} type="button" aria-pressed={c.id === chosen} onClick={() => choose(c.id)} className="jx-name absolute left-[69%] -translate-y-1/2 py-1 text-left text-soft transition-colors duration-300 hover:text-foreground aria-pressed:text-foreground" style={{ top: `${((leaders[i].y - BOX.y) / BOX.h) * 100}%` }}>
            <span className="jx-thin block text-3xl">{c.short}</span>
            <span className="mt-1 block text-sm leading-tight">{c.tail}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="bk-live-only mt-auto grid grid-cols-[1fr_auto] items-end gap-6 border-t border-line pt-5 max-[960px]:grid-cols-1 max-[960px]:justify-items-start max-[960px]:gap-3">
        <p className="max-w-[24ch] text-lg leading-snug">{company.line}</p>
        <a href={telHref(company)} className="jx-link data text-base">{company.phone}</a>
      </div>
      <p className="bk-print-only mt-auto border-t border-line pt-5 text-lg leading-snug">Call any one of them. The address, the Director and the range are the same.</p>
    </>
  );
}

/** Three facing panels, one field of colour each. */
export function CompanyPanels() {
  const chosen = useChosen();
  return (
    <ul className="flex flex-1 flex-col">
      {companies.map((c) => (
        <li key={c.id} className="relative flex flex-1 max-[960px]:min-h-[15rem] items-center overflow-hidden" style={{ backgroundColor: c.colour, color: c.onColour }}>
          <Mark company={c.id} mono className={cn("jx-fade absolute top-1/2 -left-[8cqw] size-[42cqw] -translate-y-1/2", c.id === chosen ? "scale-108" : "scale-100")} />
          <div className="ml-[40%] w-full pr-10">
            <h3 className="jx-thin text-4xl">{c.short}</h3>
            <p className="mt-1.5 text-base leading-tight">{c.tail}</p>
            <p className="data mt-4 flex flex-wrap gap-x-6 text-base leading-tight" style={{ "--line": "currentColor" } as React.CSSProperties}>
              <a href={telHref(c)} className="jx-link font-medium">{c.phone}</a>
              <a href={whatsappHref(c)} target="_blank" rel="noopener" className="jx-link" aria-label={`WhatsApp ${c.name}`}>WhatsApp</a>
              <a href={mailHref(c)} className="jx-link">{c.email}</a>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
