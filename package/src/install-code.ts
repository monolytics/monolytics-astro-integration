const INSTALL_SOURCE = 'astro';
const TRACKER_URL = 'https://cloud.monolytics.app/tracker.js';

const SCRIPT_CLOSERS: Readonly<Record<string, string>> = {
  '<': '\\u003C',
  '>': '\\u003E',
  '&': '\\u0026',
  "'": '\\u0027',
  '"': '\\u0022',
};

const settingsLiteral = (
  settings: Readonly<Record<string, string | boolean>>,
): string =>
  JSON.stringify(settings).replace(
    /\\.|[<>&']/g,
    (match) => SCRIPT_CLOSERS[match === '\\"' ? '"' : match] ?? match,
  );

/**
 * @param domainCode the site's domain code from the Monolytics install-code dialog
 * @param waitForCookieConsent start every page with tracking off until the consent tool enables it
 * @returns the inline install code, or undefined while the domain code is empty
 */
export const buildInstallCode = (
  domainCode: string,
  waitForCookieConsent: boolean,
): string | undefined => {
  const code = domainCode.trim();
  if (code === '') {
    return undefined;
  }

  const settings = {
    domainCode: code,
    installSource: INSTALL_SOURCE,
    ...(waitForCookieConsent ? { isTrackingEnabled: false } : {}),
  };

  return [
    '(function (windowArg, documentArg, scriptSrc, argA, argB) {',
    ' windowArg.monolytics = windowArg.monolytics || function () {',
    ' (windowArg.monolytics.q = windowArg.monolytics.q || []).push(arguments); };',
    ` windowArg._monolyticsSettings = ${settingsLiteral(settings)};`,
    " argA = documentArg.getElementsByTagName('head')[0];",
    " argB = documentArg.createElement('script');",
    ' argB.async = 1;',
    ' argB.src = scriptSrc;',
    ' argA.appendChild(argB);',
    ` })(window, document, '${TRACKER_URL}');`,
  ].join('');
};
