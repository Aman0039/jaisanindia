/** Puts the keyboard on a sensible place after the control that was used has gone from the page. */
export function focusAfter(find: () => HTMLElement | null | undefined) {
  requestAnimationFrame(() => find()?.focus({ preventScroll: true }));
}
