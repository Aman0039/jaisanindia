import Link from "next/link";
import { shades } from "@/content/shades";
import { formatLab } from "@/lib/color";

/** Server-rendered reference table: every value as text, for buyers who work from a list. */
export function ShadeTable() {
  return (
    <details className="group border-y border-line">
      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-7 [&::-webkit-details-marker]:hidden">
        <h2 className="display-sm">All {shades.length} shades as a table</h2>
        <span className="shrink-0 underline underline-offset-4"><span className="group-open:hidden">Show</span><span className="hidden group-open:inline">Hide</span></span>
      </summary>
      <div className="relative overflow-x-auto pb-8" tabIndex={0} role="region" aria-label="Shade table">
        <table className="data w-full min-w-[60rem] border-collapse text-left text-[0.9375rem]">
          <thead className="text-sm text-faint"><tr>{["Shade", "Code", "Hex", "Lab (D65)", "Finish", "Runs in", "Food contact", "Outdoor"].map((h) => <th key={h} scope="col" className="py-3 pr-5 font-normal">{h}</th>)}</tr></thead>
          <tbody>
            {shades.map((s) => (
              <tr key={s.code} className="border-t border-line">
                <th scope="row" className="py-2 pr-5 font-medium"><Link href={`/colour-studio?shade=${s.code}`} scroll={false} prefetch={false} className="inline-flex items-center gap-3 py-1 underline-offset-4 hover:underline"><span aria-hidden="true" className="size-6 rounded-full ring-1 ring-line" style={{ backgroundColor: s.hex }} />{s.name}</Link></th>
                <td className="pr-5">{s.code}</td><td className="pr-5">{s.hex}</td><td className="pr-5">{formatLab(s.lab)}</td><td className="pr-5">{s.finish}</td><td className="pr-5">{s.polymers.join(", ")}</td>
                <td className="pr-5">{s.foodContact ? "Yes" : "No"}</td><td>{s.outdoor ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
