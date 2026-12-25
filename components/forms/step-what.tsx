"use client";
import { useId } from "react";
import { RenderImage } from "@/components/site/render-image";
import { Input } from "@/components/ui/input";
import { getProduct } from "@/content/products";
import { productOptions } from "@/lib/enquiry/options";
import type { FieldErrors } from "@/lib/enquiry/schema";
import { cn } from "@/lib/utils";
import { controlClass, Field, FieldError } from "./field";
import type { SampleDraft } from "./sample-draft";
import { ShadeEditor } from "./shade-editor";

export type StepProps = { draft: SampleDraft; patch: (next: Partial<SampleDraft>) => void; errors: FieldErrors };

export function StepWhat({ draft, patch, errors, shades }: StepProps & { shades: string[] }) {
  const errorId = useId();
  return (
    <div className="grid gap-12">
      <fieldset role="radiogroup" aria-invalid={Boolean(errors.product)} aria-describedby={errors.product ? errorId : undefined}>
        <legend className="mb-3 text-[0.9375rem] font-medium">Product</legend>
        {errors.product && <div className="-mt-2 mb-4"><FieldError id={errorId}>{errors.product}</FieldError></div>}
        <div className="grid gap-2 sm:grid-cols-2">
          {productOptions.map(({ value, label, tone }, i) => (
            <label key={value} className={cn("relative flex h-16 cursor-pointer items-center gap-4 overflow-hidden rounded-lg border border-input bg-card pr-4 transition-colors duration-200 hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring", !tone && "pl-5 sm:col-span-2", errors.product && "border-destructive")}>
              <input type="radio" name="product" value={value} checked={draft.product === value} onChange={() => patch({ product: value })} data-field={i === 0 ? "product" : undefined} aria-describedby={errors.product ? errorId : undefined} className="absolute inset-0 z-10 cursor-pointer opacity-0" />
              {tone && <RenderImage src={getProduct(value)!.image} alt="" sizes="80px" tone={tone} className="h-full w-20 shrink-0 rounded-none" />}
              <span className="font-medium">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ShadeEditor codes={shades} error={errors.shades} />

      <Field name="reference" label="Another colour reference" optional hint="A Pantone or RAL number, or a part you will post to us." error={errors.reference}>
        {(c) => <Input {...c} maxLength={160} placeholder="Pantone 021 C" className={controlClass} value={draft.reference} onChange={(e) => patch({ reference: e.target.value })} />}
      </Field>
    </div>
  );
}
