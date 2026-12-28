/* Remembers where a tapped launcher icon was, so the next page's title icon can
 * start from there (see RouteTransition). */

const FRESH_MS = 700;

let flight: { rect: DOMRect; to: string; at: number } | null = null;

export function startFlight(link: HTMLElement, to: string) {
  const icon = link.querySelector("[data-takeoff] > *");
  flight = icon
    ? { rect: icon.getBoundingClientRect(), to, at: performance.now() }
    : null;
}

/** The take-off spot, once, if this page is the one it was heading for. */
export function takeFlight(pathname: string) {
  const current = flight;
  flight = null;
  if (!current || current.to !== pathname) return null;
  return performance.now() - current.at < FRESH_MS ? current.rect : null;
}
