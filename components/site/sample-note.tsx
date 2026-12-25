import { isLive } from "@/content/site";
import { cn } from "@/lib/utils";

/** Opens a line of small print with "Sample data." until the figures are approved. The rest of the line stays. */
export const Sample = ({ children = "Sample data. " }: { children?: string }) => (isLive ? null : children);

/** Marks unverified demo claims. Disappears when NEXT_PUBLIC_SITE_LIVE=true. */
export function SampleNote({ children = "Sample content, to be verified before launch", className }: { children?: React.ReactNode; className?: string }) {
  if (isLive) return null;
  return <p className={cn("text-sm text-faint", className)}>{children}</p>;
}
