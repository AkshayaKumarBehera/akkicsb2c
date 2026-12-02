import { NgModule } from '@angular/core';
import { CmsConfig, I18nConfig, provideConfig } from "@spartacus/core";
import { customerTicketingTranslationChunksConfig, customerTicketingTranslations } from "@spartacus/customer-ticketing/assets";
import { CustomerTicketingRootModule, CUSTOMER_TICKETING_FEATURE } from "@spartacus/customer-ticketing/root";

/**
 * My Account > Customer Service: the signed-in user's support tickets (list, details, reply,
 * close, reopen, new ticket), including those the shopping assistant opens. Pages come from the
 * CMS (support-tickets, support-ticket-details: agenticcommerce my-account-customer-service.impex).
 */
@NgModule({
  declarations: [],
  imports: [
    CustomerTicketingRootModule
  ],
  providers: [provideConfig(<CmsConfig>{
    featureModules: {
      [CUSTOMER_TICKETING_FEATURE]: {
        module: () =>
          import('@spartacus/customer-ticketing').then((m) => m.CustomerTicketingModule),
      },
    }
  }),
  provideConfig(<I18nConfig>{
    i18n: {
      resources: customerTicketingTranslations,
      chunks: customerTicketingTranslationChunksConfig,
    },
  })
  ]
})
export class CustomerTicketingFeatureModule { }
