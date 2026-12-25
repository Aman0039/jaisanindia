"use client";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import type { FieldErrors } from "@/lib/enquiry/schema";
import { Check, controlClass, Field } from "./field";

export type Person = { name: string; company: string; email: string; phone: string; consent: boolean };
type Props<T> = { value: Person; update: (patch: Partial<T>) => void; errors: FieldErrors };

export function PersonFields({ value, update, errors, companyOptional }: Props<Person> & { companyOptional?: boolean }) {
  return (
    <>
      <Field name="name" label="Your name" error={errors.name}>{(c) => <Input {...c} autoComplete="name" maxLength={80} className={controlClass} value={value.name} onChange={(e) => update({ name: e.target.value })} />}</Field>
      <Field name="company" label="Company" optional={companyOptional} error={errors.company}>{(c) => <Input {...c} autoComplete="organization" maxLength={120} className={controlClass} value={value.company} onChange={(e) => update({ company: e.target.value })} />}</Field>
      <Field name="email" label="Work email" error={errors.email}>{(c) => <Input {...c} type="email" inputMode="email" autoComplete="email" maxLength={160} className={controlClass} value={value.email} onChange={(e) => update({ email: e.target.value })} />}</Field>
      <Field name="phone" label="Phone" optional error={errors.phone}>{(c) => <Input {...c} type="tel" autoComplete="tel" maxLength={30} className={controlClass} value={value.phone} onChange={(e) => update({ phone: e.target.value })} />}</Field>
    </>
  );
}

export function ConsentField({ value, update, errors, className }: Props<Person> & { className?: string }) {
  return (
    <Check name="consent" checked={value.consent} onChange={(consent) => update({ consent })} error={errors.consent} className={className}>
      Use these details to reply to me. They are handled as described in the <Link href="/privacy" className="underline underline-offset-4">privacy notice</Link>.
    </Check>
  );
}
