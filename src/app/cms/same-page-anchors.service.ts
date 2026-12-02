import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * Same-page "#section" links in CMS text (e.g. the FAQ's menu: href="#a00" pointing at
 * <a name="a00">). Spartacus rewrites such links to the full page URL and its paragraph click
 * handler passes that absolute URL to router.navigateByUrl, so the jump never happens. This
 * handles them first: scroll to the element with that id or name and update the URL's hash.
 * It also scrolls to the hash when a page is opened with one (e.g. /faq#e00), once the CMS
 * content that holds the target has rendered.
 */
@Injectable({ providedIn: 'root' })
export class SamePageAnchorsService {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private installed = false;

  install(): void {
    if (!this.browser || this.installed) return;
    this.installed = true;
    // Capture phase: runs before Spartacus's handler on <cx-paragraph>.
    this.doc.addEventListener('click', (e) => this.onClick(e), true);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      const hash = this.doc.defaultView?.location.hash ?? '';
      if (hash.length > 1) this.scrollWhenReady(decodeURIComponent(hash.slice(1)));
    });
  }

  private onClick(e: MouseEvent): void {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link?.closest('cx-paragraph')) return; // only links in CMS text
    const win = this.doc.defaultView;
    if (!win) return;
    const url = new URL(link.href, this.doc.baseURI);
    if (!url.hash || url.origin !== win.location.origin || url.pathname !== win.location.pathname) return;
    e.preventDefault();
    e.stopPropagation();
    win.history.replaceState(win.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    this.scrollTo(decodeURIComponent(url.hash.slice(1)));
  }

  private scrollTo(id: string): boolean {
    const target = this.doc.getElementById(id) ?? this.doc.getElementsByName(id)[0];
    if (!target) return false;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }

  /** The target may be in CMS content still loading: try for a few seconds. */
  private scrollWhenReady(id: string): void {
    let tries = 0;
    const timer = setInterval(() => {
      if (this.scrollTo(id) || ++tries > 25) clearInterval(timer);
    }, 200);
  }
}
