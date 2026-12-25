import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Quality and process at Swarajya Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ title: "A colour is a number first.", line: "Quality, testing and process", tone: "#1F5FA8" });
}
