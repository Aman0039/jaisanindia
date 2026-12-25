import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Three interactive brochures: Jaisan India, Swarajya Industries and Parashar Colour Chem Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "Three companies, three brochures.", tone: "#141210", group: true });
}
