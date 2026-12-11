import type { AstroIntegration, AstroIntegrationLogger } from 'astro';

import { buildInstallCode } from './install-code.js';

export interface MonolyticsOptions {
  /** The domain code from the Monolytics install-code dialog. Without it, no page gets the code. */
  readonly domainCode?: string;
  /**
   * Start every page with tracking off until your consent tool calls
   * `monolytics('monolytics_enable_tracking')`.
   * How to connect your banner: https://monolytics.app/cookie-consent/
   */
  readonly waitForCookieConsent?: boolean;
}

type SetupParameters = Parameters<
  NonNullable<AstroIntegration['hooks']['astro:config:setup']>
>[0];

/** The part of the `astro:config:setup` parameters the integration uses. */
export interface SetupTools {
  readonly injectScript: SetupParameters['injectScript'];
  readonly logger: Pick<AstroIntegrationLogger, 'warn'>;
}

/**
 * @param options the domain code and the cookie-consent switch; `astro add` writes the call without them
 * @returns the `astro:config:setup` hook that adds the install code to every page
 */
export const addInstallCode =
  (options: MonolyticsOptions = {}) =>
  ({ injectScript, logger }: SetupTools): void => {
    const code = buildInstallCode(
      options.domainCode ?? '',
      options.waitForCookieConsent === true,
    );
    if (code === undefined) {
      logger.warn('domainCode is empty, so no page gets the Monolytics code.');
      return;
    }
    injectScript('head-inline', code);
  };

/**
 * @param options the domain code and the cookie-consent switch
 * @returns the Astro integration that adds the Monolytics install code to every page
 */
export default function monolytics(
  options?: MonolyticsOptions,
): AstroIntegration {
  return {
    name: '@monolytics/astro',
    hooks: { 'astro:config:setup': addInstallCode(options) },
  };
}
