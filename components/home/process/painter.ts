import { INK, PAPER, readableOn } from "@/lib/color";
import { formations, sackPath, type Grain } from "./formations";

const disc = (colour: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(32, 32, 31, 0, Math.PI * 2); ctx.fill();
  return c;
};

/** Draws the grains on a 2D canvas. `at` runs from 0 to 5; values between two steps show the grains on their way. */
export function createPainter(canvas: HTMLCanvasElement, grains: number, hex: string) {
  const ctx = canvas.getContext("2d");
  const from: Grain = { x: 0, y: 0, r: 0, c: 0 }, to: Grain = { x: 0, y: 0, r: 0, c: 0 };
  const plain = disc(PAPER);
  let pigment = disc(readableOn(hex, INK)), shade = hex;
  let w = 0, h = 0, places = formations(1, 1, hex), sack: Path2D | null = null;

  return {
    resize() {
      const ratio = Math.min(window.devicePixelRatio, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
      places = formations(w, h, shade); sack = sackPath(w, h);
    },
    recolour(next: string) { shade = next; pigment = disc(readableOn(next, INK)); places = formations(w, h, next); },
    draw(at: number, time: number) {
      if (!ctx || !w) return;
      ctx.clearRect(0, 0, w, h);
      const step = Math.min(places.length - 1, Math.floor(at)), next = Math.min(places.length - 1, step + 1), part = at - step;
      if (sack && at > 4.3) {
        ctx.globalAlpha = Math.min(1, (at - 4.3) / 0.6);
        ctx.strokeStyle = PAPER; ctx.lineWidth = 1.25; ctx.stroke(sack);
      }
      for (let i = 0; i < grains; i++) {
        places[step](i, grains, time, from);
        if (part > 0.001) {
          places[next](i, grains, time, to);
          const own = ((i * 61) % 97) / 97;
          const t = Math.min(1, Math.max(0, part * 1.55 - own * 0.55)), e = t * t * (3 - 2 * t), arc = Math.sin(Math.PI * e) * h * 0.09 * (own - 0.5);
          from.x += (to.x - from.x) * e + arc; from.y += (to.y - from.y) * e - Math.abs(arc);
          from.r += (to.r - from.r) * e; from.c += (to.c - from.c) * e;
        }
        const d = from.r * 2, x = from.x - from.r, y = from.y - from.r;
        if (d <= 0) continue;
        if (from.c > 0.01) { ctx.globalAlpha = from.c; ctx.drawImage(pigment, x, y, d, d); }
        if (from.c < 0.99) { ctx.globalAlpha = 1 - from.c; ctx.drawImage(plain, x, y, d, d); }
      }
      ctx.globalAlpha = 1;
    },
  };
}
