/** Moves the keyboard focus to the page content, for when the focused element goes away. */
export function focusMain(): void {
  document.querySelector('main')?.focus();
}
