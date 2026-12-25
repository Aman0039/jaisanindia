import Image from "next/image";
import { cn } from "@/lib/utils";

type RenderImageProps = { src: string; alt: string; sizes: string; tone?: string; className?: string; imgClassName?: string; /** Only for the main image at the top of a page. */ eager?: boolean };

/** Fills its (sized, relative) box. The tone shows while the picture loads, so there is no layout shift or white flash. */
export function RenderImage({ src, alt, sizes, tone, className, imgClassName, eager = false }: RenderImageProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-paper-deep", className)} style={tone ? { backgroundColor: tone } : undefined}>
      <Image src={src} alt={alt} fill sizes={sizes} preload={eager} fetchPriority={eager ? "high" : undefined} className={cn("object-cover", imgClassName)} />
    </div>
  );
}
