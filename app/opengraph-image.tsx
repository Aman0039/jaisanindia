import { ogCard, ogContentType, ogSize } from "@/lib/og/card";
import { site } from "@/content/site";

export const alt = "Colour for a brighter tomorrow. Jaisan India, Swarajya Industries and Parashar Colour Chem Industries.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: site.motto, tone: "#141210", picture: "group-petals", group: true });
}
