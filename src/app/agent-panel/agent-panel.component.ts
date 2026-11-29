import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { ActiveCartFacade, MultiCartFacade } from '@spartacus/cart/base/root';
import { AuthService, AuthStorageService, RoutingService } from '@spartacus/core';
import { firstValueFrom, take } from 'rxjs';

/** Agent service origin: it serves the panel script and the chat API. */
export const AGENT_SERVICE_URL = 'http://localhost:8787';

interface PanelElement extends HTMLElement {
  getAccessToken?: () => Promise<string | undefined>;
  getCartId?: () => Promise<string | undefined>;
}

interface CartChanged {
  userId: 'anonymous' | 'current';
  cartId: string;
  totalUnits: number;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The agentic shopping assistant (<occ-agent-panel>) on every storefront page.
 * Gives the panel the shopper's OCC token and active cart, reloads the
 * Spartacus cart when the agent changes it (mini-cart sync), and routes product
 * links through Spartacus instead of a full page load.
 */
@Component({
  selector: 'app-agent-panel',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<occ-agent-panel #panel heading="Shopping assistant" [attr.endpoint]="endpoint"></occ-agent-panel>`,
})
export class AgentPanelComponent implements AfterViewInit, OnDestroy {
  readonly endpoint = AGENT_SERVICE_URL;
  @ViewChild('panel') private panelRef?: ElementRef<PanelElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly zone = inject(NgZone);
  private readonly auth = inject(AuthService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly activeCart = inject(ActiveCartFacade);
  private readonly multiCart = inject(MultiCartFacade);
  private readonly routing = inject(RoutingService);
  private readonly cleanup: (() => void)[] = [];

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !this.panelRef) return;
    loadPanelScript(`${AGENT_SERVICE_URL}/panel/agent-panel.js`);
    // The panel's constructor resets getAccessToken/getCartId when the element
    // upgrades, so set them only once the custom element is defined.
    await customElements.whenDefined('occ-agent-panel');
    const panel = this.panelRef.nativeElement;

    panel.getAccessToken = async () => {
      if (!(await firstValueFrom(this.auth.isUserLoggedIn()))) return undefined;
      return (await firstValueFrom(this.authStorage.getToken()))?.access_token || undefined;
    };
    // Only a guest cart guid is useful to the agent; a signed-in cart is found from the token.
    panel.getCartId = async () => {
      const id = await this.currentCartId();
      return id && UUID.test(id) ? id : undefined;
    };

    this.listen(panel, 'agent-cart-changed', (e) => this.zone.run(() => this.onCartChanged((e as CustomEvent<CartChanged>).detail)));
    this.listen(panel, 'agent-product-select', (e) => {
      e.preventDefault();
      const { code, name } = (e as CustomEvent<{ code: string; name?: string }>).detail;
      this.zone.run(() => this.routing.go({ cxRoute: 'product', params: { code, ...(name ? { name } : {}) } }));
    });
  }

  ngOnDestroy(): void {
    this.cleanup.forEach((fn) => fn());
  }

  private async onCartChanged(change: CartChanged): Promise<void> {
    if (change.userId === 'anonymous') {
      const active = await this.currentCartId();
      if (active === change.cartId) {
        this.activeCart.reloadActiveCart();
      } else {
        // The agent created the guest cart: make it the storefront's active cart too.
        this.multiCart.loadCart({ userId: 'anonymous', cartId: change.cartId, extraData: { active: true } });
      }
      return;
    }
    // Signed in: the agent works on the shopper's current cart (after a save, a new one).
    this.activeCart.reloadActiveCart();
  }

  /**
   * The storefront's active cart id now, or '' when there is none. Not
   * takeActiveCartId(): that waits until a cart exists, so a guest without a
   * cart would never get an answer.
   */
  private currentCartId(): Promise<string> {
    return firstValueFrom(this.activeCart.getActiveCartId().pipe(take(1)));
  }

  private listen(el: HTMLElement, type: string, fn: (e: Event) => void): void {
    el.addEventListener(type, fn);
    this.cleanup.push(() => el.removeEventListener(type, fn));
  }
}

function loadPanelScript(src: string): void {
  if (customElements.get('occ-agent-panel') || document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement('script');
  script.src = src;
  script.defer = true;
  document.head.appendChild(script);
}
