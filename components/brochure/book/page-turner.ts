import { animate, motionValue } from "motion/react";
import { flushSync } from "react-dom";
import { createLeaf, type Leaf } from "./leaf";

/** Which opening the flat left and right pages come from. They differ only while a leaf is in the air. */
export type View = { left: number; right: number; spread: number };

const SPRING = { type: "spring", stiffness: 70, damping: 17, mass: 1, restDelta: 0.0015, restSpeed: 0.01 } as const;
const PEEK = { type: "spring", stiffness: 160, damping: 22 } as const;
const FOLLOW = { type: "spring", stiffness: 700, damping: 50, restDelta: 0.0005 } as const;
const MAX_IN_AIR = 4;

/** Owns page turning: which leaves are in the air, and how far each has travelled. React only hears about the result. */
export class PageTurner {
  /** 1 = closed at the front, 0 = open, -1 = closed at the back. Drives the shift and tilt of the whole book. */
  readonly closed = motionValue(1);
  spread = 0;
  private reduced = false;
  private book: HTMLElement | null = null;
  private leaves: Leaf[] = [];
  /** A leaf lifted by hover or drag that has not been committed yet. */
  private held: Leaf | null = null;

  constructor(private readonly last: number, private readonly onChange: (view: View) => void) {}

  setReduced(reduced: boolean) { this.reduced = reduced; }

  attach(book: HTMLElement) {
    this.book = book;
    return () => {
      this.leaves.forEach((leaf) => { leaf.animation?.stop(); leaf.destroy(); });
      this.leaves = [];
      this.held = null;
      this.book = null;
    };
  }

  /** Move without animation: first load with a hash, or while the book is not on screen. */
  jump(to: number) {
    this.finishAll();
    this.spread = this.clamp(to);
    this.closed.set(this.closedAt(this.spread));
    this.emit();
  }

  go(target: number) {
    const to = this.clamp(target);
    if (!this.book) return this.jump(to);
    const newest = this.leaves.at(-1);
    if (newest && newest === this.held && newest.to === to) return this.settle(newest, true);
    this.drop();
    if (to === this.spread) return;
    if (this.reduced) return this.crossFade(to);
    const forward = to > this.spread;
    const inAir = this.leaves.at(-1);
    if (inAir && inAir.forward !== forward) {
      if (inAir.from === to) return this.settle(inAir, false);
      this.finishAll();
    }
    if (this.leaves.length >= MAX_IN_AIR) this.finish(this.leaves[0]);
    this.settle(this.lift(to), true);
  }

  /** Lift the next page a little so it is clear it can be turned. */
  peek(forward: boolean) {
    if (this.leaves.length || this.reduced) return;
    const leaf = this.hold(forward);
    if (leaf) leaf.animation = animate(leaf.progress, forward ? 0.045 : 0.955, PEEK);
  }

  unpeek() { if (this.held) this.settle(this.held, false); }

  hold(forward: boolean) {
    if (this.held) return this.held.forward === forward ? this.held : null;
    const to = this.spread + (forward ? 1 : -1);
    if (!this.book || to < 0 || to > this.last) return null;
    this.finishAll();
    this.held = this.lift(to);
    return this.held;
  }

  drag(progress: number) {
    if (!this.held) return;
    this.held.animation?.stop();
    this.held.animation = animate(this.held.progress, Math.min(1, Math.max(0, progress)), FOLLOW);
  }

  release(clicked: boolean) {
    const leaf = this.held;
    if (!leaf) return;
    const travelled = leaf.forward ? leaf.progress.get() : 1 - leaf.progress.get();
    const speed = leaf.progress.getVelocity() * (leaf.forward ? 1 : -1);
    this.settle(leaf, clicked || travelled + speed * 0.25 > 0.5);
  }

  finishAll() { while (this.leaves.length) this.finish(this.leaves[0]); }

  private clamp = (n: number) => Math.min(this.last, Math.max(0, n));
  private closedAt = (spread: number) => (spread === 0 ? 1 : spread === this.last ? -1 : 0);
  private page = (index: number) => this.book!.querySelector<HTMLElement>(`:scope > [data-page="${index}"]`)!;

  private lift(to: number) {
    const from = this.spread;
    const [low, high] = from < to ? [from, to] : [to, from];
    const leaf = createLeaf({
      book: this.book!, from, to, front: this.page(low * 2), back: this.page(high * 2 - 1),
      rigid: low === 0 || high === this.last, order: to > from ? this.leaves.length + 1 : 7 - this.leaves.length, onProgress: () => this.updateClosed(),
    });
    this.leaves.push(leaf);
    this.emit();
    return leaf;
  }

  private settle(leaf: Leaf, complete: boolean) {
    if (this.held === leaf) this.held = null;
    const velocity = leaf.progress.getVelocity();
    leaf.animation?.stop();
    this.spread = complete ? leaf.to : leaf.from;
    this.emit();
    leaf.animation = animate(leaf.progress, complete === leaf.forward ? 1 : 0, { ...SPRING, velocity, onComplete: () => this.finish(leaf) });
  }

  private drop() {
    if (!this.held) return;
    const leaf = this.held;
    this.held = null;
    this.finish(leaf);
  }

  /** Leaves land in the order they were lifted, so finishing one also finishes any older ones. */
  private finish(leaf: Leaf) {
    const index = this.leaves.indexOf(leaf);
    if (index < 0) return;
    const landed = this.leaves.splice(0, index + 1);
    if (this.held && landed.includes(this.held)) this.held = null;
    landed.forEach((l) => l.animation?.stop());
    flushSync(() => this.emit());
    landed.forEach((l) => l.destroy());
    this.updateClosed();
  }

  private updateClosed() {
    if (!this.leaves.length) return this.closed.set(this.closedAt(this.spread));
    let value = this.closedAt(this.leaves[0].from);
    for (const l of this.leaves) value += (this.closedAt(l.to) - this.closedAt(l.from)) * (l.forward ? l.progress.get() : 1 - l.progress.get());
    this.closed.set(Math.min(1, Math.max(-1, value)));
  }

  private emit() {
    const oldest = this.leaves[0], newest = this.leaves.at(-1);
    if (!oldest || !newest) return this.onChange({ left: this.spread, right: this.spread, spread: this.spread });
    this.onChange(oldest.forward ? { left: oldest.from, right: newest.to, spread: this.spread } : { left: newest.to, right: oldest.from, spread: this.spread });
  }

  private crossFade(to: number) {
    const book = this.book!;
    const ghost = book.cloneNode(true) as HTMLElement;
    ghost.classList.add("bk-ghost");
    ghost.inert = true;
    ghost.setAttribute("aria-hidden", "true");
    [ghost, ...ghost.querySelectorAll("[id]")].forEach((el) => el.removeAttribute("id"));
    ghost.querySelectorAll('.bk-page[data-show="false"]').forEach((el) => el.remove());
    book.after(ghost);
    this.jump(to);
    animate(ghost, { opacity: [1, 0] }, { duration: 0.3, ease: "linear" }).then(() => ghost.remove());
  }
}
