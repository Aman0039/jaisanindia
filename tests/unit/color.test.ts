import { describe, expect, it } from "vitest";
import { nearestShades, shades } from "@/content/shades";
import { contrast, deltaE, formatLab, hexToLab, hexToRgb, INK, inkOn, luminance, normaliseHex, PAPER, readableOn, type Lab } from "@/lib/color";

const lab = (L: number, a: number, b: number): Lab => ({ L, a, b });

/**
 * Reference pairs published with G. Sharma, W. Wu and E. N. Dalal, "The CIEDE2000 color-difference formula:
 * implementation notes, supplementary test data, and mathematical observations" (2005), table 1.
 * Columns: L1 a1 b1, L2 a2 b2, expected difference to four decimals.
 */
const sharma: number[][] = [
  [50, 2.6772, -79.7751, 50, 0, -82.7485, 2.0425],
  [50, 3.1571, -77.2803, 50, 0, -82.7485, 2.8615],
  [50, 2.8361, -74.02, 50, 0, -82.7485, 3.4412],
  [50, -1.3802, -84.2814, 50, 0, -82.7485, 1.0],
  [50, -1.1848, -84.8006, 50, 0, -82.7485, 1.0],
  [50, -0.9009, -85.5211, 50, 0, -82.7485, 1.0],
  [50, 0, 0, 50, -1, 2, 2.3669],
  [50, -1, 2, 50, 0, 0, 2.3669],
  [50, 2.49, -0.001, 50, -2.49, 0.0009, 7.1792],
  [50, 2.49, -0.001, 50, -2.49, 0.001, 7.1792],
  [50, 2.49, -0.001, 50, -2.49, 0.0011, 7.2195],
  [50, 2.49, -0.001, 50, -2.49, 0.0012, 7.2195],
  [50, -0.001, 2.49, 50, 0.0009, -2.49, 4.8045],
  [50, -0.001, 2.49, 50, 0.001, -2.49, 4.8045],
  [50, -0.001, 2.49, 50, 0.0011, -2.49, 4.7461],
  [50, 2.5, 0, 50, 0, -2.5, 4.3065],
  [50, 2.5, 0, 73, 25, -18, 27.1492],
  [50, 2.5, 0, 61, -5, 29, 22.8977],
  [50, 2.5, 0, 56, -27, -3, 31.903],
  [50, 2.5, 0, 58, 24, 15, 19.4535],
  [50, 2.5, 0, 50, 3.1736, 0.5854, 1.0],
  [50, 2.5, 0, 50, 3.2972, 0, 1.0],
  [50, 2.5, 0, 50, 1.8634, 0.5757, 1.0],
  [50, 2.5, 0, 50, 3.2592, 0.335, 1.0],
  [60.2574, -34.0099, 36.2677, 60.4626, -34.1751, 39.4387, 1.2644],
  [63.0109, -31.0961, -5.8663, 62.8187, -29.7946, -4.0864, 1.263],
  [61.2901, 3.7196, -5.3901, 61.4292, 2.248, -4.962, 1.8731],
  [35.0831, -44.1164, 3.7933, 35.0232, -40.0716, 1.5901, 1.8645],
  [22.7233, 20.0904, -46.694, 23.0331, 14.973, -42.5619, 2.0373],
  [36.4612, 47.858, 18.3852, 36.2715, 50.5065, 21.2231, 1.4146],
  [90.8027, -2.0831, 1.441, 91.1528, -1.6435, 0.0447, 1.4441],
  [90.9257, -0.5406, -0.9208, 88.6381, -0.8985, -0.7239, 1.5381],
  [6.7747, -0.2908, -2.4247, 5.8714, -0.0985, -2.2286, 0.6377],
  [2.0776, 0.0795, -1.135, 0.9033, -0.0636, -0.5514, 0.9082],
];

describe("deltaE (CIEDE2000)", () => {
  it.each(sharma)("matches Sharma et al.: (%f, %f, %f) and (%f, %f, %f) differ by the published value", (L1, a1, b1, L2, a2, b2, expected) => {
    expect(deltaE(lab(L1, a1, b1), lab(L2, a2, b2))).toBeCloseTo(expected, 4);
  });

  it.each(sharma)("gives the same answer in either direction: (%f, %f, %f) and (%f, %f, %f)", (L1, a1, b1, L2, a2, b2, expected) => {
    expect(deltaE(lab(L2, a2, b2), lab(L1, a1, b1))).toBeCloseTo(expected, 4);
  });

  it("is zero for identical colours, including neutrals", () => {
    for (const { lab: value } of shades) expect(deltaE(value, value)).toBe(0);
    expect(deltaE(lab(50, 0, 0), lab(50, 0, 0))).toBe(0);
  });
});

describe("normaliseHex", () => {
  it.each([["ff6b00", "#FF6B00"], ["  #ff6b00 ", "#FF6B00"], ["#abc", "#AABBCC"], ["FFF", "#FFFFFF"]])("reads %j", (input, expected) => {
    expect(normaliseHex(input)).toBe(expected);
  });
  it.each(["", "#", "ff6b0", "#ff6b000", "ggg", "rgb(1,2,3)", "##ffffff"])("rejects %j", (input) => {
    expect(normaliseHex(input)).toBeNull();
  });
});

describe("hexToRgb and hexToLab", () => {
  it("splits channels", () => expect(hexToRgb("#1F5FA8")).toEqual({ r: 31, g: 95, b: 168 }));

  // Standard sRGB, D65 values.
  it.each([
    ["#FFFFFF", 100, 0, 0],
    ["#000000", 0, 0, 0],
    ["#FF0000", 53.24, 80.09, 67.2],
    ["#00FF00", 87.73, -86.18, 83.18],
    ["#0000FF", 32.3, 79.19, -107.86],
    ["#777777", 50.03, 0, 0],
  ])("converts %s", (hex, L, a, b) => {
    const result = hexToLab(hex);
    expect(result.L).toBeCloseTo(L, 1);
    expect(result.a).toBeCloseTo(a, 1);
    expect(result.b).toBeCloseTo(b, 1);
  });

  it("formats Lab to one decimal", () => expect(formatLab(lab(53.241, 80.09, -0.04))).toMatch(/^53\.2, 80\.1, -?0\.0$/));
});

describe("contrast helpers", () => {
  it("knows black and white", () => {
    expect(luminance("#FFFFFF")).toBeCloseTo(1, 5);
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
  });
  it("picks the more readable text colour for every shade", () => {
    for (const { hex } of shades) {
      const picked = contrast(hex, inkOn(hex));
      expect(picked).toBeGreaterThanOrEqual(Math.max(contrast(hex, INK), contrast(hex, "#FFFFFF")) - 1e-9);
    }
  });
  it("makes every shade readable as text on paper and on ink", () => {
    for (const { hex } of shades) {
      expect(contrast(readableOn(hex, PAPER), PAPER)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(readableOn(hex, INK), INK)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("nearestShades", () => {
  it("finds every library shade as its own nearest match", () => {
    for (const shade of shades) {
      const [first] = nearestShades(shade.hex, 1);
      expect(first.difference).toBe(0);
      expect(first.shade.code).toBe(shade.code);
    }
  });
  it("returns the requested number, closest first", () => {
    const results = nearestShades("#2F7F86", 8);
    expect(results).toHaveLength(8);
    const differences = results.map((r) => r.difference);
    expect(differences).toEqual([...differences].sort((a, b) => a - b));
  });
  it("returns six by default and never more than the library holds", () => {
    expect(nearestShades("#000000")).toHaveLength(6);
    expect(nearestShades("#000000", 500)).toHaveLength(shades.length);
  });
  it("agrees with a full search of the library", () => {
    for (const hex of ["#123456", "#C0FFEE", "#808080", "#FF00FF"]) {
      const target = hexToLab(hex);
      expect(nearestShades(hex, 1)[0].difference).toBe(Math.min(...shades.map((s) => deltaE(target, s.lab))));
    }
  });
  it("gives sensible answers", () => {
    expect(nearestShades("#000000", 1)[0].shade.name).toBe("Carbon Jet");
    expect(nearestShades("#FF6C02", 1)[0].shade.code).toBe("SWJ-101");
    expect(nearestShades("#FFFFFF", 1)[0].shade.family).toBe("White");
  });
});

describe("shade library", () => {
  it("has 60 shades with unique codes, names and valid hex values", () => {
    expect(shades).toHaveLength(60);
    expect(new Set(shades.map((s) => s.code)).size).toBe(60);
    expect(new Set(shades.map((s) => s.name)).size).toBe(60);
    for (const { hex, polymers } of shades) {
      expect(normaliseHex(hex)).toBe(hex);
      expect(polymers.length).toBeGreaterThan(0);
    }
  });
});
