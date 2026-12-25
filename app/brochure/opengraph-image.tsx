import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "The Swarajya Industries interactive brochure";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "The brochure", line: "The full range, page by page", tone: "#141210" });
}
