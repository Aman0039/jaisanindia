import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Swarajya Industries. Colour, engineered.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "Colour, engineered.", line: "Masterbatch and pigments made in Maharashtra" });
}
