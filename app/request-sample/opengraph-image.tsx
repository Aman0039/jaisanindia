import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Request a sample from Swarajya Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "Request a sample", line: "Tell us the colour, the polymer and the part", tone: "#FF6B00" });
}
