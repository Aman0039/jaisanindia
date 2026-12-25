// Turns linear light into a finished picture: exposure, highlight roll-off, contrast and saturation.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const toSrgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

export async function grade(px, width, height, file, { exposure = 1, contrast = 0.12, saturation = 1.04, shoulder = 0.62, vignette = 0.1, quality = 82, lift = 0 } = {}) {
  const out = Buffer.allocUnsafe(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 3, dx = x / width - 0.5, dy = y / height - 0.5;
    const v = exposure * (1 - vignette * (dx * dx + dy * dy) * 2);
    let r = px[i] * v + lift, g = px[i + 1] * v + lift, b = px[i + 2] * v + lift;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = Math.max(0, l + (r - l) * saturation); g = Math.max(0, l + (g - l) * saturation); b = Math.max(0, l + (b - l) * saturation);
    // Compress by the brightest channel so hue survives, then ease very hot highlights toward white.
    const peak = Math.max(r, g, b);
    if (peak > shoulder) {
      const d = 1 - shoulder, soft = 1 - (d * d) / (peak + d - shoulder), k = soft / peak;
      const mix = 1 - 1 / (0.16 * (peak - soft) + 1);
      r = r * k * (1 - mix) + soft * mix; g = g * k * (1 - mix) + soft * mix; b = b * k * (1 - mix) + soft * mix;
    }
    const c = [r, g, b];
    for (let k = 0; k < 3; k++) {
      const s = toSrgb(Math.min(1, c[k]));
      out[i + k] = Math.round(255 * (s + contrast * (s * s * (3 - 2 * s) - s)) + (Math.random() - 0.5) * 0.6);
    }
  }
  const img = sharp(out, { raw: { width, height, channels: 3 } });
  let q = quality, buf;
  do { buf = await img.clone().webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer(); q -= 4; } while (buf.length > 345 * 1024 && q > 50);
  await writeFile(file, buf);
  return { kb: Math.round(buf.length / 1024), quality: q + 4 };
}
