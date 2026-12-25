"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { companyOfPage } from "@/components/companies/page-company";
import { useShortlist } from "@/lib/shortlist";
import { cn } from "@/lib/utils";

/** Main call to action: a pigment pill with its arrow in a disc. Counts the shades saved so far. On a company's own pages the request is addressed to that company. */
export function SampleLink({ large = false, onClick, className }: { large?: boolean; onClick?: () => void; className?: string }) {
  const saved = useShortlist().length, company = companyOfPage(usePathname());
  return (
    <Link href={company ? `/request-sample?company=${company.id}` : "/request-sample"} onClick={onClick} className={cn("group inline-flex shrink-0 items-center rounded-full bg-pigment font-medium whitespace-nowrap text-on-pigment ring-1 ring-paper/15 transition-transform duration-300 ease-soft active:scale-[0.98]", large ? "h-14 gap-4 pr-2 pl-7" : "h-12 gap-3 pr-1.5 pl-5 text-[0.9375rem]", className)}>
      <span>Request a sample{saved > 0 && <span className="data"> ({saved}<span className="sr-only"> shades saved</span>)</span>}</span>
      <span aria-hidden="true" className={cn("relative grid place-items-center overflow-hidden rounded-full bg-on-pigment text-pigment", large ? "size-10" : "size-9")}>
        <ArrowRight strokeWidth={1.75} className="col-start-1 row-start-1 size-4.5 transition-transform duration-500 ease-soft group-hover:translate-x-[180%]" />
        <ArrowRight strokeWidth={1.75} className="col-start-1 row-start-1 size-4.5 -translate-x-[180%] transition-transform duration-500 ease-soft group-hover:translate-x-0" />
      </span>
    </Link>
  );
}
