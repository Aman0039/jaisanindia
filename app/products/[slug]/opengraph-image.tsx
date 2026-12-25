import { notFound } from "next/navigation";
import { getProduct } from "@/content/products";
import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Product overview from Swarajya Industries";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  return ogCard({ title: product.headline, line: product.name, tone: product.tone });
}
