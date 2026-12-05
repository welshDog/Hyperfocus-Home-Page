// Decides whether a link click should run as an animated (view-transition)
// client navigation. Anything unusual is left to the browser.

export type LinkInfo = { href: string; target: string; download: boolean }
export type ClickInfo = {
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  defaultPrevented: boolean
}

// Routes that are not public pages (route handlers, Mission Control).
const SKIP_PREFIXES = ['/api/', '/admin']

/** Path + search to navigate to, or null to let the browser handle it. */
export function shouldTransition(
  link: LinkInfo,
  click: ClickInfo,
  origin: string,
  currentPath: string,
): string | null {
  if (click.defaultPrevented || click.button !== 0) return null
  if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null
  if ((link.target && link.target !== '_self') || link.download) return null

  let url: URL
  try {
    url = new URL(link.href, origin)
  } catch {
    return null
  }
  if (url.origin !== origin) return null
  if (SKIP_PREFIXES.some((p) => url.pathname === p || url.pathname.startsWith(p))) {
    return null
  }
  // Same page with a hash: let the browser scroll.
  if (url.hash && url.pathname === currentPath) return null

  return url.pathname + url.search
}

/** A valid, unique view-transition-name for a product image. */
export function productVtName(slug: string): string {
  return 'p-' + slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
}
