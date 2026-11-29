import { NgModule } from '@angular/core';
import { translationChunksConfig, translations } from "@spartacus/assets";
import { FeaturesConfig, I18nConfig, OccConfig, provideConfig, RoutingConfig, SiteContextConfig } from "@spartacus/core";
import { defaultCmsContentProviders, layoutConfig, mediaConfig } from "@spartacus/storefront";

@NgModule({
  declarations: [],
  imports: [
  ],
  providers: [provideConfig(layoutConfig), provideConfig(mediaConfig), ...defaultCmsContentProviders, provideConfig(<OccConfig>{
    backend: {
      occ: {
        baseUrl: 'https://localhost:9002',
      }
    },
  }), provideConfig(<SiteContextConfig>{
    context: {},
  }), provideConfig(<I18nConfig>{
    i18n: {
      resources: translations,
      chunks: translationChunksConfig,
      fallbackLang: 'en'
    },
  }), provideConfig(<FeaturesConfig>{
    features: {
      level: '2211.19'
    }
  }), provideConfig(<RoutingConfig>{
    routing: {
      routes: {
        // The shopping assistant links products by code; the name segment is optional.
        product: { paths: ['product/:productCode/:name', 'product/:productCode'], paramsMapping: { productCode: 'code' } },
      },
    },
  }),provideConfig({
    checkout: {
      guest: true,
      express: true
    }
  })]
})
export class SpartacusConfigurationModule { }
