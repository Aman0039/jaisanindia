"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { areaClass, controlClass, Field } from "./field";
import { ConsentField, PersonFields } from "./person-fields";
import type { StepProps } from "./step-what";

export function StepYou({ draft, patch, errors }: StepProps) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2">
      <PersonFields value={draft} update={patch} errors={errors} />
      <Field name="city" label="Delivery city" error={errors.city}>{(c) => <Input {...c} autoComplete="address-level2" maxLength={80} className={controlClass} value={draft.city} onChange={(e) => patch({ city: e.target.value })} />}</Field>
      <Field name="country" label="Delivery country" error={errors.country}>{(c) => <Input {...c} autoComplete="country-name" maxLength={80} className={controlClass} value={draft.country} onChange={(e) => patch({ country: e.target.value })} />}</Field>
      <Field name="message" label="Anything else we should know" optional error={errors.message} className="sm:col-span-2">{(c) => <Textarea {...c} maxLength={2000} className={areaClass} value={draft.message} onChange={(e) => patch({ message: e.target.value })} />}</Field>
      <ConsentField value={draft} update={patch} errors={errors} className="sm:col-span-2" />
    </div>
  );
}
