import { getCompany, type CompanyId } from "@/content/companies";
import { cn } from "@/lib/utils";
import { Mark } from "./mark";

/** Mark and name of one company. Everything is sized in em, so `text-…` on the parent scales the whole logo. */
export function Logo({ company = "jaisan", mono, className }: { company?: CompanyId; mono?: boolean; className?: string }) {
  const { short, tail } = getCompany(company);
  return (
    <span className={cn("inline-flex items-center gap-[0.55em] text-[1rem]", className)}>
      <Mark company={company} mono={mono} className="size-[2.75em] shrink-0" />
      <span className="flex flex-col">
        <span className="font-display text-[1.6em] leading-[0.95] tracking-[-0.03em]">{short}</span>{" "}
        <span className="mt-[0.3em] text-[0.75em] leading-none font-medium whitespace-nowrap opacity-80">{tail}</span>
      </span>
    </span>
  );
}
