import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Last section of a company page: one sentence and two ways forward. */
export function Closing({ title, body, field = false }: { title: string; body: string; field?: boolean }) {
  return (
    <section className={cn("section", field && "on-pigment")}>
      <div className="shell grid items-end gap-10 lg:grid-cols-12">
        <h2 className="display-lg lg:col-span-7">{title}</h2>
        <div className="lg:col-span-4 lg:col-start-9 lg:pb-2">
          <p className={cn("text-lg", !field && "text-soft")}>{body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/request-sample">Request a sample</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/contact">Contact us</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
