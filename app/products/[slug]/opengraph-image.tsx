import { notFound } from "next/navigation";
import { getProduct, products } from "@/content/products";
import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Product overview from Jaisan India";
export const size = ogSize;
export const contentType = ogContentType;

export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  return ogCard({ title: product.headline, line: product.name, tone: product.tone });
}
