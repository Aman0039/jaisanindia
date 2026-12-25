import Link from "next/link";
import { companies, type Company } from "@/content/companies";
import { cn } from "@/lib/utils";

/** A quiet way on to the other two companies at the same address. */
export function OtherCompanies({ company, className }: { company: Company; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-6 gap-y-1", className)}>
      <span>At the same address:</span>
      {companies.filter((c) => c.id !== company.id).map((c) => <Link key={c.id} href={c.path} className="inline-block py-1.5 underline underline-offset-4">{c.name}</Link>)}
    </p>
  );
}
