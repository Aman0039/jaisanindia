"use client";
import { Button } from "@/components/ui/button";
import { usePigment } from "@/components/site/pigment-provider";
import { nearestShades, type Shade } from "@/content/shades";
import { formatLab, inkOn } from "@/lib/color";
import { useShortlist } from "@/lib/shortlist";
import { CopyButton } from "./copy-button";
import { useStudio } from "./studio-context";
import { finishNotes, polymerNames } from "./studio-utils";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 border-t border-line py-2.5"><dt className="text-sm text-faint">{label}</dt><dd>{children}</dd></div>;
}

export function ShadeFacts({ shade }: { shade: Shade }) {
  const { openShade, toggleSaved } = useStudio();
  const { shade: sitePigment, setShade } = usePigment();
  const saved = useShortlist().includes(shade.code);
  const inUse = sitePigment.code === shade.code;
  const related = nearestShades(shade.hex, 5).slice(1);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={() => toggleSaved(shade.code)} className="flex-1">{saved ? "Remove from shortlist" : "Save to shortlist"}</Button>
        <Button size="lg" variant="outline" aria-disabled={inUse} onClick={() => { if (!inUse) setShade(shade); }} className="flex-1">{inUse ? "In use on this site" : "Use this colour on the site"}</Button>
      </div>

      <dl className="mt-7">
        <Row label="Hex"><CopyButton value={shade.hex} label="hex value" className="-my-2">{shade.hex}</CopyButton></Row>
        <Row label="Lab (D65)"><CopyButton value={formatLab(shade.lab)} label="Lab values" className="-my-2">{formatLab(shade.lab)}</CopyButton></Row>
        <Row label="Finish">{shade.finish}<span className="block text-sm text-soft">{finishNotes[shade.finish]}</span></Row>
        <Row label="Runs in">{shade.polymers.map((p) => polymerNames[p]).join(", ")}</Row>
        <Row label="Food contact">{shade.foodContact ? "Grade available" : "No standard grade"}</Row>
        <Row label="Outdoor use">{shade.outdoor ? "Grade available" : "No standard grade"}</Row>
      </dl>

      <h3 className="mt-6 text-sm text-faint">Nearest in the library</h3>
      <ul className="mt-2 grid grid-cols-4 overflow-hidden rounded-lg">
        {related.map(({ shade: near, difference }) => (
          <li key={near.code}>
            <button type="button" onClick={() => openShade(near.code)} className="flex h-24 w-full flex-col justify-end p-2.5 text-left text-[0.8125rem] leading-tight focus-visible:outline-current focus-visible:-outline-offset-5" style={{ backgroundColor: near.hex, color: inkOn(near.hex) }}>
              <span className="font-medium">{near.name}</span><span className="data mt-0.5">ΔE {difference.toFixed(1)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-faint">Your screen only approximates this colour. The moulded plaque is the standard.</p>
    </>
  );
}
