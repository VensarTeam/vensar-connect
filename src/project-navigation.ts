/** Clear transient launch UI before a history snapshot and after its restoration. */
export function subscribeToProjectReturn(target: EventTarget, reset: () => void) {
  target.addEventListener('pagehide', reset)
  target.addEventListener('pageshow', reset)
  return () => {
    target.removeEventListener('pagehide', reset)
    target.removeEventListener('pageshow', reset)
  }
}
