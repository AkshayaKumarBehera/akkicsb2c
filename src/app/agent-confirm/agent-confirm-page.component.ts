import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthStorageService, RoutingService } from '@spartacus/core';
import { firstValueFrom } from 'rxjs';
import { AGENT_SERVICE_URL } from '../agent-panel/agent-panel.component';

/** The confirmation card the agent service stores for a proposal (figures computed by Commerce). */
interface ConfirmCard {
  id: string;
  title: string;
  lines: { name: string; quantity: number; total?: string }[];
  details: { label: string; value: string }[];
  totals: { label: string; value: string }[];
  confirmLabel: string;
  notice?: string;
  expiresAt: string;
}

/**
 * /agent/confirm/:id: where the signed-in shopper confirms an action an outside assistant
 * (over MCP) prepared, such as placing an order (design §9: C-tier tools return a confirmation URL
 * to a Commerce-hosted confirm page). The assistant can't confirm; only this page, as the same
 * account the assistant signed in with, can. AuthGuard on the route sends signed-out users to
 * the login and back here. Rendered in the CMS page /agent/confirm (flex type AgentConfirmComponent),
 * whose title is the page heading.
 */
@Component({
  selector: 'app-agent-confirm-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  styles: [
    `
      /* The account page template stretches slot children to full width, so size an inner box. */
      :host { display: block; }
      .agent-page { max-width: 640px; margin: 0 auto; }
      .card { border: 1px solid var(--cx-color-light, #d9dee3); border-radius: 8px; padding: 1.25rem; }
      .row { display: flex; justify-content: space-between; gap: 1rem; padding: 0.35rem 0; }
      .row + .row { border-top: 1px solid var(--cx-color-light, #eef0f2); }
      .label { color: var(--cx-color-secondary, #5b6b7c); }
      .grand { font-weight: 700; }
      .notice { margin: 1rem 0; font-size: 0.9rem; color: var(--cx-color-secondary, #5b6b7c); }
      .actions { display: flex; gap: 0.75rem; margin-top: 1rem; }
      .result { margin-top: 1rem; font-weight: 600; }
      .error { color: var(--cx-color-danger, #b00020); }
    `,
  ],
  template: `
    <div class="agent-page">
      <p class="label">An assistant you connected to this store prepared this. Nothing happens until you press the button.</p>

      <p *ngIf="loading()">Loading…</p>
      <p *ngIf="error()" class="error">{{ error() }}</p>

      <div *ngIf="card() as c" class="card">
        <h2>{{ c.title }}</h2>
        <div class="row" *ngFor="let l of c.lines">
          <span>{{ l.name }} <span class="label">× {{ l.quantity }}</span></span><span>{{ l.total }}</span>
        </div>
        <div class="row" *ngFor="let d of c.details"><span class="label">{{ d.label }}</span><span>{{ d.value }}</span></div>
        <div class="row" *ngFor="let t of c.totals" [class.grand]="t.label === 'Total'"><span>{{ t.label }}</span><span>{{ t.value }}</span></div>
        <p *ngIf="c.notice" class="notice">{{ c.notice }}</p>

        <div *ngIf="state() === 'pending'" class="actions">
          <button type="button" class="btn btn-primary" [disabled]="busy()" (click)="decide('confirm')">{{ c.confirmLabel }}</button>
          <button type="button" class="btn btn-secondary" [disabled]="busy()" (click)="decide('cancel')">Cancel</button>
        </div>
        <p *ngIf="state() === 'expired'" class="error">This confirmation expired. Ask your assistant to prepare it again.</p>
        <p *ngIf="result()" class="result">{{ result() }}</p>
      </div>
    </div>
  `,
})
export class AgentConfirmPageComponent implements OnInit {
  private readonly routing = inject(RoutingService);
  private readonly authStorage = inject(AuthStorageService);

  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly card = signal<ConfirmCard | undefined>(undefined);
  readonly state = signal<string>('pending');
  readonly result = signal<string | undefined>(undefined);

  private async id(): Promise<string> {
    return (await firstValueFrom(this.routing.getParams()))['id'] ?? '';
  }

  private async token(): Promise<string | undefined> {
    return (await firstValueFrom(this.authStorage.getToken()))?.access_token || undefined;
  }

  async ngOnInit(): Promise<void> {
    try {
      const res = await fetch(`${AGENT_SERVICE_URL}/api/confirmations/${encodeURIComponent(await this.id())}`, {
        headers: { authorization: `Bearer ${await this.token()}` },
      });
      const body = await res.json();
      if (!res.ok) {
        this.error.set(body.error ?? 'This confirmation link isn’t valid.');
        return;
      }
      this.card.set(body.card);
      this.state.set(body.state);
      if (body.result) this.result.set(body.result);
    } catch {
      this.error.set('The assistant service can’t be reached right now. Try again shortly.');
    } finally {
      this.loading.set(false);
    }
  }

  async decide(decision: 'confirm' | 'cancel'): Promise<void> {
    this.busy.set(true);
    try {
      const res = await fetch(`${AGENT_SERVICE_URL}/api/confirmations/${encodeURIComponent(await this.id())}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${await this.token()}` },
        body: JSON.stringify({ decision }),
      });
      const body = await res.json();
      this.result.set(body.text ?? body.error);
      this.state.set(body.status === 'done' ? 'done' : body.status === 'cancelled' ? 'cancelled' : 'refused');
    } catch {
      this.result.set('Something went wrong. Check your orders before trying again.');
      this.busy.set(false);
    }
  }
}
