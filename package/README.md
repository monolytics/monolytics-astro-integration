# Monolytics for Astro

Adds [Monolytics](https://monolytics.app) session replay and surveys
to every page of an Astro site.

## Install

```sh
npx astro add @monolytics/astro
```

or install it yourself:

```sh
npm install @monolytics/astro
```

## Configure

In `astro.config.mjs`, add the integration with your domain code. Find the
code in Monolytics: Sites → your site → Install code.

```js
import { defineConfig } from 'astro/config';
import monolytics from '@monolytics/astro';

export default defineConfig({
  integrations: [monolytics({ domainCode: 'YOUR_DOMAIN_CODE' })],
});
```

Build and deploy the site. Every page now loads the Monolytics tracker from
`https://cloud.monolytics.app`. While `domainCode` is empty, no page gets the
code.

## Options

| Option                 | Default | What it does                                                                                                                                      |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domainCode`           | —       | Your site's domain code. Without it, no page gets the code.                                                                                       |
| `waitForCookieConsent` | `false` | Starts every page with tracking off until your consent tool turns it on. [How to connect your banner (?)](https://monolytics.app/cookie-consent/) |

With `waitForCookieConsent: true`, your cookie banner calls
`monolytics('monolytics_enable_tracking')` on every page load while consent
holds, and `monolytics('monolytics_disable_tracking')` when the visitor
withdraws it.

## Help

Guide: <https://monolytics.app/integrations/astro/>. Support:
support@monolytics.app.

## License

MIT
