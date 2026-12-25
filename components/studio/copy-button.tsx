"use client";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/** The visible value is the button: click it and it is on the clipboard. */
export function CopyButton({ value, label, children, className }: { value: string; label: string; children: React.ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); }
    catch { toast.error("Copying is blocked in this browser", { description: value }); }
  };
  return (
    <button type="button" onClick={copy} className={cn("group/copy inline-flex min-h-9 items-center gap-2 text-left", className)}>
      <span className="data">{children}</span>
      <span aria-hidden="true" className="text-faint transition-colors group-hover/copy:text-foreground">{copied ? <Check className="size-4 text-foreground" strokeWidth={2.5} /> : <Copy className="size-4" />}</span>
      <span className="sr-only">Copy {label}</span>
      <span role="status" className="sr-only">{copied ? `${label} copied` : ""}</span>
    </button>
  );
}
