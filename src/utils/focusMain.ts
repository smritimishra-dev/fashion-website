/** Moves the keyboard focus to the page content, for when the focused element goes away. */
export function focusMain(): void {
  document.querySelector('main')?.focus();
}

/** The same, but only when the focus is already lost. The page does not scroll. */
export function catchLostFocus(): void {
  if (document.activeElement === document.body) document.querySelector('main')?.focus({ preventScroll: true });
}
