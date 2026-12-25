import { motionValue, type AnimationPlaybackControls, type MotionValue } from "motion/react";

const STRIPS = 12;
/** How far a paper page bends (degrees): leading while it is pulled over, trailing while it falls. */
const PULL = 58;
const TRAIL = 34;

export type Leaf = {
  from: number;
  to: number;
  forward: boolean;
  /** 0 = lying on the right, 1 = lying on the left. */
  progress: MotionValue<number>;
  order: number;
  animation?: AnimationPlaybackControls;
  destroy: () => void;
};

type LeafOptions = { book: HTMLElement; front: HTMLElement; back: HTMLElement; from: number; to: number; rigid: boolean; order: number; onProgress: () => void };

/** Shading of one side of a strip: a flat tint plus a gradient towards the darker edge, so neighbouring strips meet in the same tone. */
type Shades = { flat: HTMLElement; spine: HTMLElement; edge: HTMLElement; core?: HTMLElement };

const make = (className: string, parent?: HTMLElement) => {
  const el = document.createElement("div");
  el.className = className;
  parent?.appendChild(el);
  return el;
};

/** A picture of a page: same markup and styles, but inert, without ids, with images decoded up front. */
function copyPage(page: HTMLElement) {
  const copy = page.cloneNode(true) as HTMLElement;
  copy.dataset.show = "true";
  copy.dataset.near = "true";
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  copy.querySelectorAll("img").forEach((img) => { img.loading = "eager"; img.decoding = "sync"; });
  return copy;
}

/** Sits just behind the page picture and reaches past the strip, so nothing shines through the hinges. */
function makeCore(strip: HTMLElement, page: HTMLElement, isBack: boolean) {
  const core = make("bk-core", strip);
  if (isBack) core.dataset.back = "";
  core.style.backgroundColor = getComputedStyle(page.querySelector(".bk-sheet") ?? page).backgroundColor;
  return make("bk-shade", core);
}

/** How much a side turns away from the light, which comes from the reader. */
function darkness(angle: number, side: number) {
  const facing = Math.cos((angle * Math.PI) / 180);
  return Math.min(0.46, side ? (1 + facing) * 0.3 : (1 - facing) * 0.4);
}

/**
 * Builds one turning leaf out of narrow strips hinged to each other, so paper bends instead of
 * swinging like a door. Covers are a single rigid strip on a board.
 */
export function createLeaf({ book, front, back, from, to, rigid, order, onProgress }: LeafOptions): Leaf {
  const width = book.clientWidth / 2;
  const height = book.clientHeight;
  const over = parseFloat(getComputedStyle(book.querySelector<HTMLElement>(".bk-board")!).top) * -1 || 0;
  const count = rigid ? 1 : STRIPS;
  const stripWidth = width / count;

  const root = make("bk-leaf");
  root.setAttribute("aria-hidden", "true");
  root.inert = true;
  if (rigid) root.dataset.rigid = "";

  const strips: { el: HTMLElement; sides: Shades[] }[] = [];
  let parent = root;
  for (let i = 0; i < count; i++) {
    const el = make("bk-strip", parent);
    el.style.width = `${stripWidth}px`;
    if (rigid) {
      const board = make("bk-board", el);
      Object.assign(board.style, { left: "0", right: "auto", width: `${width + over}px`, borderRadius: "0 .4rem .4rem 0" });
    }
    const sides = [front, back].map((page, side) => {
      const core = rigid ? undefined : makeCore(el, page, side === 1);
      const face = make("bk-face", el);
      if (side) face.dataset.back = "";
      if (rigid) face.style.transform = side ? "rotateY(180deg) translateZ(.6px)" : "translateZ(.6px)";
      const copy = copyPage(page);
      const cover = page.dataset.cover !== undefined;
      const pageX = side ? -(width - (i + 1) * stripWidth) : -i * stripWidth;
      Object.assign(copy.style, { left: `${pageX - (cover && side ? over : 0)}px`, top: cover ? `${-over}px` : "0", width: `${width + (cover ? over : 0)}px`, height: `${height + (cover ? over * 2 : 0)}px` });
      face.appendChild(copy);
      const flat = make("bk-shade", face), spine = make("bk-shade", face), edge = make("bk-shade", face);
      spine.dataset.from = side ? "right" : "left";
      edge.dataset.from = side ? "left" : "right";
      return { flat, spine, edge, core };
    });
    strips.push({ el, sides });
    parent = el;
  }

  // A cover turns over the bare table on one side, where there is no page to throw a shadow on.
  const cast = (side: string, bare: boolean) => (bare ? null : book.querySelector<HTMLElement>(`.bk-cast[data-side="${side}"]`));
  const castRight = cast("right", back.dataset.cover !== undefined), castLeft = cast("left", front.dataset.cover !== undefined);
  const progress = motionValue(to > from ? 0 : 1);

  const render = () => {
    const p = Math.min(1, Math.max(0, progress.get()));
    const bend = rigid ? 0 : Math.sin(Math.PI * p) * PULL * (1 - p) - Math.sin(Math.PI * p) * TRAIL * p;
    root.style.transform = `translateZ(${1 + (1 - p) * (8 - order) * 0.4 + p * order * 0.4}px)`;
    const angleAt = (i: number) => Math.max(-180, Math.min(0, -180 * p - bend * (count === 1 ? 0 : i / (count - 1) - 0.42)));
    strips.forEach(({ el, sides }, i) => {
      el.style.transform = `${i ? `translateX(${stripWidth}px) ` : ""}rotateY(${angleAt(i) - (i ? angleAt(i - 1) : 0)}deg)`;
      sides.forEach(({ flat, spine, edge, core }, side) => {
        const near = darkness(rigid ? angleAt(0) : angleAt(i - 0.5), side), far = darkness(rigid ? angleAt(0) : angleAt(i + 0.5), side);
        const base = Math.min(near, far);
        flat.style.opacity = String(base);
        spine.style.opacity = String((near - base) / (1 - base));
        edge.style.opacity = String((far - base) / (1 - base));
        if (core) core.style.opacity = String((near + far) / 2);
      });
    });
    const reach = Math.cos(Math.PI * p);
    const strength = Math.sin(Math.PI * p);
    if (castRight) { castRight.style.opacity = String(p < 0.5 ? strength * 0.5 : strength * 0.12); castRight.style.transform = `translateZ(.4px) scaleX(${Math.max(0.12, Math.min(1, reach + 0.12))})`; }
    if (castLeft) { castLeft.style.opacity = String(p > 0.5 ? strength * 0.5 : strength * 0.12); castLeft.style.transform = `translateZ(.4px) scaleX(${Math.max(0.12, Math.min(1, 0.12 - reach))})`; }
    onProgress();
  };

  const stop = progress.on("change", render);
  book.appendChild(root);
  render();

  return {
    from, to, forward: to > from, progress, order,
    destroy() {
      stop();
      progress.destroy();
      root.remove();
      if (castRight) castRight.style.opacity = "0";
      if (castLeft) castLeft.style.opacity = "0";
    },
  };
}
