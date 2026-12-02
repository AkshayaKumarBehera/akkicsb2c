import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthStorageService } from '@spartacus/core';
import { firstValueFrom } from 'rxjs';
import { AGENT_SERVICE_URL } from '../agent-panel/agent-panel.component';

interface ConnectedAssistant {
  id: string;
  name: string;
  connected: string;
  lastUsed: string;
}

/**
 * My Account > Connected assistants (design §5 "revocable from My Account", Phase 4c): the outside
 * assistants (over MCP) the signed-in user allowed to use this store for them, and revoking one.
 * Revoking stops that assistant at once (its tokens and the store token behind them), and its
 * unconfirmed proposals can no longer be confirmed. AuthGuard on the route. Rendered in the CMS page
 * /my-account/connected-assistants (flex type ConnectedAssistantsComponent), whose title is the heading.
 */
@Component({
  selector: 'app-connected-assistants-page',
  standalone: true,
  imports: [CommonModule],
  styles: [
    `
      /* The account page template stretches slot children to full width, so size an inner box. */
      :host { display: block; }
      .agent-page { max-width: 720px; margin: 0 auto; }
      .row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.9rem 0; border-top: 1px solid var(--cx-color-light, #d9dee3); }
      .meta { color: var(--cx-color-secondary, #5b6b7c); font-size: 0.9rem; }
      .error { color: var(--cx-color-danger, #b00020); }
    `,
  ],
  template: `
    <div class="agent-page">
      <p class="meta">
        Assistants you signed in to this store with (for example from Claude or another AI app). They can search, manage your cart and
        prepare orders for you; anything that places, cancels or approves something still needs you to confirm it here.
      </p>
      <p *ngIf="loading()">Loading…</p>
      <p *ngIf="error()" class="error">{{ error() }}</p>
      <p *ngIf="!loading() && !error() && !assistants().length">No assistants are connected to your account.</p>
      <div class="row" *ngFor="let a of assistants()">
        <div>
          <strong>{{ a.name }}</strong>
          <div class="meta">Connected {{ a.connected | date: 'medium' }} · last used {{ a.lastUsed | date: 'medium' }}</div>
        </div>
        <button type="button" class="btn btn-secondary" [disabled]="busy() === a.id" (click)="revoke(a)">Revoke access</button>
      </div>
      <p *ngIf="message()">{{ message() }}</p>
    </div>
  `,
})
export class ConnectedAssistantsPageComponent implements OnInit {
  private readonly authStorage = inject(AuthStorageService);

  readonly loading = signal(true);
  readonly error = signal<string | undefined>(undefined);
  readonly assistants = signal<ConnectedAssistant[]>([]);
  readonly busy = signal<string | undefined>(undefined);
  readonly message = signal<string | undefined>(undefined);

  private async headers(): Promise<Record<string, string>> {
    const token = (await firstValueFrom(this.authStorage.getToken()))?.access_token;
    return token ? { authorization: `Bearer ${token}` } : {};
  }

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<void> {
    try {
      const res = await fetch(`${AGENT_SERVICE_URL}/api/mcp/grants`, { headers: await this.headers() });
      const body = await res.json();
      if (!res.ok) this.error.set(body.error ?? 'Your connected assistants can’t be shown right now.');
      else this.assistants.set(body.assistants ?? []);
    } catch {
      this.error.set('The assistant service can’t be reached right now. Try again shortly.');
    } finally {
      this.loading.set(false);
    }
  }

  async revoke(a: ConnectedAssistant): Promise<void> {
    this.busy.set(a.id);
    try {
      const res = await fetch(`${AGENT_SERVICE_URL}/api/mcp/grants/${encodeURIComponent(a.id)}/revoke`, { method: 'POST', headers: await this.headers() });
      this.message.set(res.ok ? `${a.name} no longer has access to your account.` : 'That couldn’t be revoked. Reload the page and try again.');
      await this.load();
    } finally {
      this.busy.set(undefined);
    }
  }
}
