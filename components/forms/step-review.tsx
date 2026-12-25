"use client";
import { Button } from "@/components/ui/button";
import type { SampleEnquiry } from "@/lib/enquiry/schema";
import { summarise } from "@/lib/enquiry/summary";
import { Details } from "./outcome";
import { steps } from "./sample-draft";

const groups = [["Product", "Shades", "Colour reference"], ["Polymer", "Process", "End use", "Quantity", "Requirements"], ["Name", "Company", "Email", "Phone", "Deliver to", "Message", "Send to"]];

export function StepReview({ enquiry, onEdit }: { enquiry: SampleEnquiry; onEdit: (step: number) => void }) {
  const rows = summarise(enquiry);
  return (
    <div className="grid grid-cols-1 gap-10">
      {groups.map((labels, i) => (
        <section key={steps[i].id} aria-label={steps[i].label}>
          <div className="mb-2 flex items-center justify-between gap-4">
            <h3 className="text-lg font-medium">{steps[i].label}</h3>
            <Button type="button" variant="ghost" size="sm" className="-mr-4 h-11 underline underline-offset-4" onClick={() => onEdit(i)}>Edit<span className="sr-only"> {steps[i].label.toLowerCase()}</span></Button>
          </div>
          <Details rows={rows.filter((r) => labels.includes(r.label))} />
        </section>
      ))}
    </div>
  );
}
