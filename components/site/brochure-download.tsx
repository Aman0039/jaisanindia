import { PDF_FILE_NAME, PDF_PATH } from "@/content/brochure";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Download mark whose arrow drops into the tray on hover. */
function DownloadMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-5 overflow-visible", className)}>
      <path d="M12 3v12m-5-5 5 5 5-5" className="transition-transform duration-500 ease-soft group-hover/button:translate-y-[3px]" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

/** Saves the brochure PDF. The icon alone is used in the header, icon and words in the mobile menu. */
export function BrochureDownload({ withLabel = false, className }: { withLabel?: boolean; className?: string }) {
  return (
    <Button asChild variant={withLabel ? "outline" : "ghost"} size={withLabel ? "lg" : "icon"} className={className}>
      <a href={PDF_PATH} download={PDF_FILE_NAME} aria-label={withLabel ? undefined : "Download the brochure (PDF)"} title={withLabel ? undefined : "Download the brochure (PDF)"}>
        <DownloadMark />{withLabel && "Download the brochure"}
      </a>
    </Button>
  );
}
