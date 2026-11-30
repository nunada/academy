/** Scrolls an element to the top of the window, just below the header that stays on the screen (taller for a signed-in visitor on a phone, so it is measured).
 *  Used when a game starts: the button that starts it can be far down a long menu, and what must be seen then is the game. */
export function showBelowHeader(el: Element | null | undefined): void {
  if (!el) return
  const header = document.querySelector('.topbar')?.getBoundingClientRect().height ?? 0
  const top = el.getBoundingClientRect().top + window.scrollY - header - 8
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: Math.max(0, top), behavior: calm ? 'auto' : 'smooth' })
}
