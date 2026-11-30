import { provideHttpClient, withFetch, withInterceptorsFromDi } from "@angular/common/http";
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { EffectsModule } from "@ngrx/effects";
import { StoreModule } from "@ngrx/store";
import { AuthGuard } from "@spartacus/core";
import { AppRoutingModule } from "@spartacus/storefront";
import { AgentConfirmPageComponent } from './agent-confirm/agent-confirm-page.component';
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
    // Confirm page for actions an outside assistant (MCP) prepared; signed-in shoppers only.
    RouterModule.forChild([{ path: 'agent/confirm/:id', component: AgentConfirmPageComponent, canActivate: [AuthGuard] }]),
    EffectsModule.forRoot([]),
    SpartacusModule,
    AgentPanelComponent
  ],
  providers: [provideHttpClient(withFetch(), withInterceptorsFromDi())],
  bootstrap: [AppComponent]
})
export class AppModule { }
