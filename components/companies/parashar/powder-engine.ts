import { BOX, dots } from "./dots";

/** One dot of colour and the grains it is made of. Positions are in pixels from the dot's centre. */
type Heap = { x: number; y: number; r: number; fill: string; solid: number; from: number; to: number };
export type Powder = { set: (mix: number) => void; push: (x: number, y: number) => void; rest: () => void; resize: () => void; visible: (on: boolean) => void; stop: () => void };

const REACH = 13, SPRING = 0.045, DRAG = 0.84;
const ease = (t: number) => 1 - (1 - t) ** 3;

/**
 * Draws loose powder that gathers into clean dots as `mix` goes from 0 to 1. A finished dot is a plain disc.
 * When the pointer comes near, it breaks up into its grains and then closes again.
 * Nothing is drawn while nothing moves. `bleed` is how far the canvas reaches past the box, as a share of its width.
 */
export function startPowder(canvas: HTMLCanvasElement, box: HTMLElement, bleed: number, still: boolean): Powder {
  const ctx = canvas.getContext("2d")!;
  const count = Math.min(6500, Math.max(3400, Math.round(box.clientWidth * 11)));
  const area = dots.reduce((sum, d) => sum + d.r ** 1.6, 0);
  const x = new Float32Array(count), y = new Float32Array(count), vx = new Float32Array(count), vy = new Float32Array(count);
  const homeX = new Float32Array(count), homeY = new Float32Array(count), looseX = new Float32Array(count), looseY = new Float32Array(count), late = new Float32Array(count), size = new Float32Array(count);
  const heaps: Heap[] = [];
  let unit = 1, pad = 0, mix = 1, frame = 0, onScreen = true, pointer: { x: number; y: number } | null = null;

  let n = 0;
  dots.forEach((d, i) => {
    const to = i === dots.length - 1 ? count : Math.min(count, n + Math.round((count * d.r ** 1.6) / area));
    heaps.push({ x: d.x, y: d.y, r: d.r, fill: d.fill, solid: 1, from: n, to });
    for (; n < to; n++) {
      const a = Math.random() * Math.PI * 2, reach = Math.sqrt(Math.random()) * d.r * 0.97;
      homeX[n] = d.x + Math.cos(a) * reach; homeY[n] = d.y + Math.sin(a) * reach;
      // Loose powder drifts away from the middle of the fan and mixes a little with its neighbours.
      const b = Math.random() * Math.PI * 2, far = d.r * 0.6 + Math.abs(Math.random() + Math.random() + Math.random() - 1.5) * 19;
      looseX[n] = Math.cos(b) * far + (d.x - 30) * 0.1; looseY[n] = Math.sin(b) * far;
      late[n] = Math.random() * 0.45; size[n] = 0.3 + Math.random() ** 2 * 0.6;
    }
  });

  const target = (i: number) => { const t = ease(Math.min(1, Math.max(0, (mix - late[i]) / (1 - 0.45)))); return 1 - t; };
  function settle() { for (let i = 0; i < count; i++) { const away = target(i); x[i] = homeX[i] + looseX[i] * away; y[i] = homeY[i] + looseY[i] * away; vx[i] = vy[i] = 0; } }

  function resize() {
    const w = box.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
    unit = (w / BOX.w) * dpr; pad = bleed * BOX.w;
    canvas.width = Math.round((BOX.w + pad * 2) * unit);
    canvas.height = Math.round((BOX.h + pad * 2) * unit);
    draw();
  }

  /** Moves everything on by one frame. Returns true while something is still moving. */
  function step(): boolean {
    let busy = false;
    for (const h of heaps) {
      const near = pointer && Math.hypot(pointer.x - h.x, pointer.y - h.y) < h.r + REACH * 0.55;
      let slowest = 0;
      if (h.solid < 1 || near || mix < 1) for (let i = h.from; i < h.to; i++) {
        const away = target(i), tx = homeX[i] + looseX[i] * away, ty = homeY[i] + looseY[i] * away;
        vx[i] += (tx - x[i]) * SPRING; vy[i] += (ty - y[i]) * SPRING;
        if (pointer) {
          const dx = x[i] - pointer.x, dy = y[i] - pointer.y, d = Math.hypot(dx, dy);
          if (d < REACH && d > 0.01) { const force = ((1 - d / REACH) ** 2 * 1.5) / d; vx[i] += dx * force; vy[i] += dy * force; }
        }
        vx[i] *= DRAG; vy[i] *= DRAG; x[i] += vx[i]; y[i] += vy[i];
        slowest = Math.max(slowest, Math.abs(vx[i]) + Math.abs(vy[i]), Math.abs(tx - x[i]));
      }
      const whole = mix >= 1 && !near && slowest < 1.2 ? 1 : 0;
      h.solid = whole ? Math.min(1, h.solid + 0.035) : Math.max(0, h.solid - 0.2);
      if (h.solid !== whole || slowest > 0.03) busy = true;
    }
    return busy;
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(unit, 0, 0, unit, pad * unit, pad * unit);
    for (const h of heaps) {
      ctx.fillStyle = h.fill;
      if (h.solid < 1) for (let i = h.from; i < h.to; i++) { const s = size[i]; ctx.fillRect(x[i] - s / 2, y[i] - s / 2, s, s); }
      if (h.solid > 0) { ctx.beginPath(); ctx.arc(h.x, h.y, h.r * ease(h.solid), 0, Math.PI * 2); ctx.fill(); }
    }
  }

  function loop() { frame = 0; const busy = step(); draw(); if (busy && onScreen) wake(); }
  function wake() { if (!frame && onScreen) frame = requestAnimationFrame(loop); }

  settle(); resize();
  return {
    set(next) {
      mix = next;
      if (still) { for (const h of heaps) h.solid = mix >= 1 ? 1 : 0; settle(); draw(); } else wake();
    },
    push(px, py) { if (still) return; const w = box.clientWidth / BOX.w; pointer = { x: px / w, y: py / w }; wake(); },
    rest() { pointer = null; wake(); },
    resize,
    visible(on) { onScreen = on; if (on) wake(); else { cancelAnimationFrame(frame); frame = 0; } },
    stop() { cancelAnimationFrame(frame); },
  };
}
