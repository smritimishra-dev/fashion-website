/**
 * Runs when the visitor comes back from another tab, another window or a locked phone. Coming back can send
 * more than one event. Returns the function that ends it.
 */
export function onReturn(run: () => void): () => void {
  const comeBack = () => {
    if (document.visibilityState === 'visible') run();
  };
  document.addEventListener('visibilitychange', comeBack);
  window.addEventListener('focus', comeBack);
  return () => {
    document.removeEventListener('visibilitychange', comeBack);
    window.removeEventListener('focus', comeBack);
  };
}
