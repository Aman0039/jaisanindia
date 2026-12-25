import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Contact Swarajya Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "Ask the people who make it.", line: "Sales and technical team", tone: "#E3A008" });
}
