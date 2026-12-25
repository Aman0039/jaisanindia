import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "About Swarajya Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "We make colour, and we answer for it.", line: "About the company and its name", tone: "#7A1F3D" });
}
