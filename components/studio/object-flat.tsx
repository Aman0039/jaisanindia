import { bottleCap, bottleProfile, closure, plaque, type ObjectForm } from "./object-profile";

const outline = () => {
  const right = bottleProfile.map(([r, y]) => `${r.toFixed(3)} ${(-y).toFixed(3)}`);
  const left = [...bottleProfile].reverse().map(([r, y]) => `${(-r).toFixed(3)} ${(-y).toFixed(3)}`);
  return `M${right.join("L")}L${left.join("L")}Z`;
};

/** Drawn preview: shows at once, and stays if the browser has no WebGL. */
export function ObjectFlat({ form, hex, backlit }: { form: ObjectForm; hex: string; backlit: boolean }) {
  const height = plaque.stepHeight * 3;
  return (
    <>
    {backlit && <div className="absolute inset-y-0 left-0 w-[59%] bg-paper" />}
    <svg viewBox="-2 -3.1 4 3.5" aria-hidden="true" className="absolute inset-0 size-full p-[6%]">
      <defs>
        <linearGradient id="flat-round" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" /><stop offset="0.18" stopColor="#fff" stopOpacity="0.1" /><stop offset="0.24" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.32" stopColor="#fff" stopOpacity="0.06" /><stop offset="0.7" stopColor="#000" stopOpacity="0.06" /><stop offset="1" stopColor="#000" stopOpacity="0.36" />
        </linearGradient>
      </defs>
      <ellipse cx="0.15" cy="0" rx="1.05" ry="0.1" fill="#000" opacity="0.2" />
      {[hex, "url(#flat-round)"].map((fill) => (
        <g key={fill} fill={fill}>
          {form === "bottle" && <><path d={outline()} /><rect x={-bottleCap.radius} y={-bottleCap.base - bottleCap.height} width={bottleCap.radius * 2} height={bottleCap.height} rx="0.04" /></>}
          {form === "closure" && <rect x={-closure.radius} y={-closure.height - 0.4} width={closure.radius * 2} height={closure.height} rx="0.08" />}
          {form === "plaque" && <rect x={-plaque.width / 2} y={-height} width={plaque.width} height={height} rx="0.04" />}
        </g>
      ))}
    </svg>
    </>
  );
}
