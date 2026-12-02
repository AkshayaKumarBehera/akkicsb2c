import { provideHttpClient, withFetch, withInterceptorsFromDi } from "@angular/common/http";
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { EffectsModule } from "@ngrx/effects";
import { StoreModule } from "@ngrx/store";
import { AuthGuard, CmsConfig, provideConfig } from "@spartacus/core";
import { AppRoutingModule, CmsPageGuard, PageLayoutComponent } from "@spartacus/storefront";
import { AgentConfirmPageComponent } from './agent-confirm/agent-confirm-page.component';
import { ConnectedAssistantsPageComponent } from './agent-confirm/connected-assistants-page.component';
import { AgentPanelComponent } from './agent-panel/agent-panel.component';
import { AppComponent } from './app.component';
import { SpartacusModule } from './spartacus/spartacus.module';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    StoreModule.forRoot({}),
    AppRoutingModule,
    // The agent's pages are CMS content pages (agenticcommerceb2c cms/agent-pages.impex), so the header,
    // breadcrumb and title come from them; the flex components mapped below render the bodies.
    // Signed-in users only (AuthGuard sends others to the login and back).
    RouterModule.forChild([
      // Confirm an action an outside assistant (MCP) prepared (Phase 4b).
      { path: 'agent/confirm/:id', component: PageLayoutComponent, canActivate: [AuthGuard, CmsPageGuard], data: { pageLabel: '/agent/confirm' } },
      // My Account > Connected assistants: see and revoke assistants' access (Phase 4c).
      { path: 'my-account/connected-assistants', component: PageLayoutComponent, canActivate: [AuthGuard, CmsPageGuard], data: { pageLabel: '/my-account/connected-assistants' } },
    ]),
    EffectsModule.forRoot([]),
    SpartacusModule,
    AgentPanelComponent
  ],
  providers: [
    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    provideConfig(<CmsConfig>{
      cmsComponents: {
        AgentConfirmComponent: { component: AgentConfirmPageComponent },
        ConnectedAssistantsComponent: { component: ConnectedAssistantsPageComponent },
      },
    }),
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
