import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "slingif",
    entrypoint: "vinext/server/fetch-handler",
    workersDev: false,
    previewUrls: false,
    compatibilityDate: "2026-12-14",
    compatibilityFlags: ["nodejs_compat", "nodejs_compat_populate_process_env"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      APIFY_TOKEN: bindings.secret(),
      APIFY_ACTOR: bindings.secret(),
      GOOGLE_PAGESPEED_KEY: bindings.secret(),
      NEXT_PUBLIC_CARTO_BASEMAP_KEY: bindings.secret(),
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: bindings.secret(),
      NEXT_PUBLIC_CLERK_SIGN_IN_URL: bindings.secret(),
      NEXT_PUBLIC_CLERK_SIGN_UP_URL: bindings.secret(),
      NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL: bindings.secret(),
      NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL: bindings.secret(),
      CLERK_SECRET_KEY: bindings.secret(),
      DATABASE_URL: bindings.secret(),
      DODO_API_KEY: bindings.secret(),
      DODO_WEBHOOK_SECRET: bindings.secret(),
      DODO_ENVIRONMENT: bindings.secret(),
      DODO_PRO_MONTHLY_PRODUCT_ID: bindings.secret(),
      DODO_PRO_YEARLY_PRODUCT_ID: bindings.secret(),
      DODO_STUDIO_MONTHLY_PRODUCT_ID: bindings.secret(),
      DODO_STUDIO_YEARLY_PRODUCT_ID: bindings.secret(),
      CONTACT_EMAIL: bindings.sendEmail({
        destinationAddress: "kshitijraoranjannew99@gmail.com",
      }),
    },
  }),
});
