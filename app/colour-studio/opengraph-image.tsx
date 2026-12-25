import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Colour Studio by Swarajya Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "Colour Studio", line: "Find a shade, measure it and save it for a sample", tone: "#0F7C7C" });
}
