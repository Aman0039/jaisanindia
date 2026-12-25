export type Basis = "rate" | "parts";
export type Limits = { min: number; max: number; step: number };
export type FieldName = "rate" | "partWeight" | "partsPerHour" | "dosage" | "hours" | "shifts";

export const limits: Record<FieldName, Limits> = {
  rate: { min: 1, max: 10000, step: 1 },
  partWeight: { min: 0.1, max: 50000, step: 0.1 },
  partsPerHour: { min: 1, max: 500000, step: 1 },
  dosage: { min: 0.1, max: 20, step: 0.1 },
  hours: { min: 1, max: 24, step: 0.5 },
  shifts: { min: 1, max: 93, step: 1 },
};

const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
export const formatAmount = (value: number) => (value < 100 ? decimal : number).format(value);

/** Null when the text is not a number inside the field's limits. */
export function readField(name: FieldName, text: string): number | null {
  const value = Number(text);
  const { min, max } = limits[name];
  return text.trim() !== "" && Number.isFinite(value) && value >= min && value <= max ? value : null;
}

/** "2–3%" becomes { low: 2, high: 3 }. Grades dosed "As required" have no range. */
export function parseDosage(text: string): { low: number; high: number } | null {
  const [low, high = low] = (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  return low === undefined ? null : { low, high };
}

/** Dosage is by weight of the finished mix, so 2% means 20 kg in every tonne. */
export function letdown({ throughput, dosage, hours, shifts }: { throughput: number; dosage: number; hours: number; shifts: number }) {
  const perHour = (throughput * dosage) / 100;
  return { perTonne: dosage * 10, perShift: perHour * hours, perMonth: perHour * hours * shifts, resinParts: (100 - dosage) / dosage };
}
