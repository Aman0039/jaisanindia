"use client";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { polymerOptions, processOptions, quantityOptions } from "@/lib/enquiry/options";
import { Check, Choice, controlClass, Field, selectClass } from "./field";
import type { StepProps } from "./step-what";

const options = (values: string[]) => values.map((value) => ({ value, label: value }));

export function StepApplication({ draft, patch, errors }: StepProps) {
  return (
    <div className="grid gap-10">
      <Choice name="polymer" legend="Base polymer" options={options(polymerOptions)} value={draft.polymer} onChange={(polymer) => patch({ polymer })} error={errors.polymer} />
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2">
        <Field name="process" label="Process" error={errors.process}>
          {({ name, ...c }) => (
            <Select name={name} value={draft.process} onValueChange={(process) => patch({ process })}>
              <SelectTrigger {...c} className={selectClass}><SelectValue placeholder="Choose one" /></SelectTrigger>
              <SelectContent position="popper" sideOffset={6} className="max-h-80">{processOptions.map((p) => <SelectItem key={p} value={p} className="py-2.5 pl-4 text-base">{p}</SelectItem>)}</SelectContent>
            </Select>
          )}
        </Field>
        <Field name="endUse" label="What are you making?" error={errors.endUse}>
          {(c) => <Input {...c} maxLength={160} placeholder="28 mm bottle caps" className={controlClass} value={draft.endUse} onChange={(e) => patch({ endUse: e.target.value })} />}
        </Field>
      </div>
      <Choice name="quantity" legend="Quantity you expect to need each month" options={options(quantityOptions)} value={draft.quantity} onChange={(quantity) => patch({ quantity })} error={errors.quantity} />
      <fieldset>
        <legend className="mb-4 text-[0.9375rem] font-medium">Tick what applies</legend>
        <div className="grid gap-4">
          <Check name="foodContact" checked={draft.foodContact} onChange={(foodContact) => patch({ foodContact })}>It will touch food or drink</Check>
          <Check name="outdoor" checked={draft.outdoor} onChange={(outdoor) => patch({ outdoor })}>It will be used outdoors</Check>
        </div>
      </fieldset>
    </div>
  );
}
