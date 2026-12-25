/** Outlines shared by the flat preview and the 3D one, so nothing jumps when the 3D version takes over. */
export type ObjectForm = "bottle" | "closure" | "plaque";
export const objectForms: { value: ObjectForm; label: string }[] = [{ value: "bottle", label: "Bottle" }, { value: "closure", label: "Closure" }, { value: "plaque", label: "Plaque" }];

type Point = [radius: number, y: number];

const bezier = (a: Point, b: Point, c: Point, d: Point, steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t;
    const at = (k: 0 | 1) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
    return [at(0), at(1)];
  });

/** Half outline from the base up, in the same units as the 3D scene. */
export const bottleProfile: Point[] = [
  [0, 0], [0.5, 0],
  ...bezier([0.52, 0], [0.62, 0], [0.66, 0.05], [0.66, 0.16], 14),
  ...bezier([0.66, 1.62], [0.66, 2.02], [0.31, 2.0], [0.29, 2.36]),
  [0.29, 2.5],
];
export const bottleCap = { radius: 0.345, base: 2.42, height: 0.44 };
export const closure = { radius: 1, height: 0.78 };
/** Side view of the stepped test plaque: three wall thicknesses in one moulding. */
export const plaque = { width: 1.7, stepHeight: 0.8, depths: [0.34, 0.2, 0.09] };
