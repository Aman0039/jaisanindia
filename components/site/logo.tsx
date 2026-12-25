import { cn } from "@/lib/utils";

/** Wordmark: the Devanagari name carries the brand, the Latin name explains it, the tag completes it. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span lang="mr" aria-hidden="true" className="-mt-1 font-deva text-[1.625rem] leading-none">स्वराज्य</span>
      <span className="text-[1.0625rem] leading-none font-semibold tracking-[-0.02em]">Swarajya</span>{" "}
      <span className="rounded-md border border-line px-1.5 py-1 text-[0.6875rem] leading-none font-medium text-soft max-[374px]:hidden lg:max-xl:hidden">Industries</span>
    </span>
  );
}
