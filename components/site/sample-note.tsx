import { isLive } from "@/content/site";
import { cn } from "@/lib/utils";

/** Marks unverified demo claims. Disappears when NEXT_PUBLIC_SITE_LIVE=true. */
export function SampleNote({ children = "Sample content, to be verified before launch", className }: { children?: React.ReactNode; className?: string }) {
  if (isLive) return null;
  return <p className={cn("text-sm text-faint", className)}>{children}</p>;
}
