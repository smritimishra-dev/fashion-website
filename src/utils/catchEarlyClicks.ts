const PAGE = document.documentElement;

/**
 * While one page fades into the next, the browser gives every click to the whole document.
 * This ends the fade at once and passes the click on, so nobody has to wait or click twice.
 */
export function catchEarlyClicks(): () => void {
  const endFade = (event: PointerEvent) => {
    if (event.target !== PAGE) return;
    for (const animation of document.getAnimations()) {
      const { pseudoElement } = animation.effect as KeyframeEffect;
      if (pseudoElement?.startsWith('::view-transition')) animation.finish();
    }
  };
  const passOn = (event: MouseEvent) => {
    if (event.target !== PAGE || event.ctrlKey || event.metaKey || event.shiftKey) return;
    document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('a, button, label, input')?.click();
  };

  document.addEventListener('pointerdown', endFade);
  document.addEventListener('click', passOn);
  return () => {
    document.removeEventListener('pointerdown', endFade);
    document.removeEventListener('click', passOn);
  };
}
