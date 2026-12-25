"use client";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { companyFromLink, companyOptions, DEFAULT_COMPANY } from "@/lib/enquiry/options";
import { areaClass, controlClass, Field, selectClass } from "./field";
import { ConsentField, PersonFields } from "./person-fields";
import type { StepProps } from "./step-what";

export function StepYou({ draft, patch, errors }: StepProps) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2">
      <PersonFields value={draft} update={patch} errors={errors} />
      <Field name="city" label="Delivery city" error={errors.city}>{(c) => <Input {...c} autoComplete="address-level2" maxLength={80} className={controlClass} value={draft.city} onChange={(e) => patch({ city: e.target.value })} />}</Field>
      <Field name="country" label="Delivery country" error={errors.country}>{(c) => <Input {...c} autoComplete="country-name" maxLength={80} className={controlClass} value={draft.country} onChange={(e) => patch({ country: e.target.value })} />}</Field>
      <Field name="message" label="Anything else we should know" optional error={errors.message} className="sm:col-span-2">{(c) => <Textarea {...c} maxLength={2000} className={areaClass} value={draft.message} onChange={(e) => patch({ message: e.target.value })} />}</Field>
      <Field name="sendTo" label="Who should make it?" hint="All three make the same ranges, at the same address. Leave this as it is if you are not sure." error={errors.sendTo} className="sm:col-span-2">
        {({ name, ...c }) => (
          <Select name={name} value={draft.sendTo} onValueChange={(value) => patch({ sendTo: companyFromLink(value) || DEFAULT_COMPANY })}>
            <SelectTrigger {...c} className={selectClass}><SelectValue /></SelectTrigger>
            <SelectContent position="popper" sideOffset={6}>{companyOptions.map((o) => <SelectItem key={o.value} value={o.value} className="py-2.5 pl-4 text-base">{o.label}</SelectItem>)}</SelectContent>
          </Select>
        )}
      </Field>
      <ConsentField value={draft} update={patch} errors={errors} className="sm:col-span-2" />
    </div>
  );
}
