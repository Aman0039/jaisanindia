import type { CSSProperties } from "react";
import { INK, inkOn, PAPER, readableOn } from "@/lib/color";

/** Pair with `.on-pigment` to fill one section with a product or industry tone instead of the visitor's pigment. */
export const toneVars = (hex: string) =>
  ({
    "--pigment": hex,
    "--on-pigment": inkOn(hex),
    "--pigment-text": readableOn(hex, PAPER),
    "--pigment-text-dark": readableOn(hex, INK),
  }) as CSSProperties;

/** On a full field the default hover colour is the field itself, so the solid button turns into an outline instead. */
export const solidOnField = "hover:border-foreground hover:bg-transparent hover:text-foreground";

/** Left padding that keeps text inside a full-width band lined up with `.shell`. */
export const bleedStart = "pl-[max(var(--gutter),calc((100vw-96rem)/2+var(--gutter)))]";
export const bleedEnd = "pr-[max(var(--gutter),calc((100vw-96rem)/2+var(--gutter)))]";
