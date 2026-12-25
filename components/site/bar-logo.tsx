"use client";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { leadCompany, type Company } from "@/content/companies";
import { cn } from "@/lib/utils";

/** The way home. It carries the logo of the company whose page this is, and Jaisan India everywhere else. */
export function BarLogo({ company = leadCompany, onClick }: { company?: Company; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} title="Home page" className="flex shrink-0 items-center py-2">
      {/* The longest name keeps its second line for screens that have room for it. */}
      <Logo company={company.id} className={cn("max-[20rem]:[&>span>span:last-child]:sr-only", company.id === "parashar" && "text-[0.875rem] sm:text-[1rem] lg:text-[0.875rem] xl:text-[1rem] max-[22.4rem]:text-[0.75rem] max-[22.4rem]:[&>span>span:last-child]:sr-only")} />
      <span className="sr-only">, home page</span>
    </Link>
  );
}
