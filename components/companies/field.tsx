import type { CSSProperties } from "react";
import { marks } from "@/components/brand/marks";
import type { Company, CompanyId } from "@/content/companies";
import { cn } from "@/lib/utils";

/** The colours a company stands on: Jaisan on carbon black, Swarajya on saffron, Parashar on pure white. */
type Ground = { ground: string; text: string; soft: string; line: string };
const grounds: Record<CompanyId, Ground> = {
  jaisan: { ground: "#141210", text: "#f5f3ee", soft: "#c9c3b8", line: "rgb(245 243 238 / 0.24)" },
  swarajya: { ground: "#ff9a1f", text: "#141210", soft: "#2f200b", line: "rgb(20 18 16 / 0.34)" },
  parashar: { ground: "#ffffff", text: "#141210", soft: "#4b4640", line: "rgb(20 18 16 / 0.16)" },
};
/** The paper of a company page. Only Swarajya's differs from its ground: a warm white under the saffron. */
const papers: Partial<Record<CompanyId, Ground>> = { swarajya: { ground: "#fcf7ee", text: "#141210", soft: "#4d4235", line: "rgb(92 52 8 / 0.24)" } };

/** Re-points the site's tokens at the company, so buttons, lines and focus rings follow it and not the picked shade. */
export function groundOf(c: Company, on: "colour" | "paper" = "colour"): CSSProperties {
  const { ground, text, soft, line } = (on === "paper" && papers[c.id]) || grounds[c.id];
  const onSaffron = c.id === "swarajya" && on === "colour";
  return {
    "--background": ground, "--foreground": text, "--soft": soft, "--faint": soft, "--line": line, "--border": line, "--ring": text, "--accent-text": text,
    "--primary": text, "--primary-foreground": ground,
    "--primary-hover": onSaffron ? "#3a2a14" : c.colour, "--primary-hover-foreground": onSaffron ? "#ffffff" : c.onColour,
    backgroundColor: ground, color: text,
  } as CSSProperties;
}

const crops: Record<CompanyId, string> = { jaisan: "55 19 35 46", swarajya: "52 17 42 60", parashar: "55 4 38 88" };

/** The part of the mark that differs: three petals, five petals or the dots. Used large, as a picture. */
export function Accents({ company, className, tones, style }: { company: CompanyId; className?: string; tones?: readonly string[]; style?: CSSProperties }) {
  return (
    <svg viewBox={crops[company]} aria-hidden="true" className={cn("overflow-visible", className)} style={style}>
      {marks[company].accents.map((a, i) => <path key={i} d={a.d} fill={tones?.[i] ?? a.fill} />)}
    </svg>
  );
}
