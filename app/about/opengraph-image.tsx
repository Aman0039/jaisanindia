import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "About Jaisan India";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "We make colour, and we answer for it.", line: "The company, its name and the group", tone: "#7A1F3D" });
}
