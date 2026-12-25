"use client";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import type { Company } from "@/content/companies";
import { cn } from "@/lib/utils";

/** Puts the phone number on the clipboard, for people who read this on a computer and dial on a phone. */
export function CopyNumber({ company, className }: { company: Company; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(company.phone); setCopied(true); }
    catch { toast.error("Copying is blocked in this browser", { description: company.phone }); }
  };
  return (
    <>
      <button type="button" onClick={copy} aria-label={`Copy the phone number of ${company.name}`} title="Copy the number" className={cn("inline-grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-foreground/10", className)}>
        {copied ? <Check aria-hidden="true" strokeWidth={2.25} className="size-5" /> : <Copy aria-hidden="true" strokeWidth={1.75} className="size-5" />}
      </button>
      <span role="status" className="sr-only">{copied ? "Phone number copied" : ""}</span>
    </>
  );
}
