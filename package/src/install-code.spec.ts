import { describe, expect, it } from 'vitest';

import { buildInstallCode } from './install-code.js';

describe('buildInstallCode', () => {
  it.each(['', '  \t\n'])(
    'adds nothing without a domain code (%j)',
    (domainCode) => {
      expect(buildInstallCode(domainCode, false)).toBeUndefined();
    },
  );

  it('writes the settings before the tracker request', () => {
    expect(buildInstallCode(' tjfMW3JBc7 ', false)).toBe(
      '(function (windowArg, documentArg, scriptSrc, argA, argB) {' +
        ' windowArg.monolytics = windowArg.monolytics || function () {' +
        ' (windowArg.monolytics.q = windowArg.monolytics.q || []).push(arguments); };' +
        ' windowArg._monolyticsSettings = {"domainCode":"tjfMW3JBc7","installSource":"astro"};' +
        " argA = documentArg.getElementsByTagName('head')[0];" +
        " argB = documentArg.createElement('script');" +
        ' argB.async = 1;' +
        ' argB.src = scriptSrc;' +
        ' argA.appendChild(argB);' +
        " })(window, document, 'https://cloud.monolytics.app/tracker.js');",
    );
  });

  it('starts with tracking off while waiting for consent', () => {
    expect(buildInstallCode('abc', true)).toContain(
      '_monolyticsSettings = {"domainCode":"abc","installSource":"astro","isTrackingEnabled":false};',
    );
  });

  it('escapes every character that could close the script', () => {
    const code = buildInstallCode(`a</script><b>&'"`, false) ?? '';

    expect(code).toContain(
      '"domainCode":"a\\u003C/script\\u003E\\u003Cb\\u003E\\u0026\\u0027\\u0022"',
    );
    expect(code).not.toContain('</script>');
  });

  it('keeps an escaped backslash before the closing quote', () => {
    const code = buildInstallCode('a\\', false) ?? '';
    const literal = /_monolyticsSettings = (\{.*?\});/.exec(code)?.[1] ?? '';

    expect(JSON.parse(literal)).toStrictEqual({
      domainCode: 'a\\',
      installSource: 'astro',
    });
  });

  it('keeps a quote after a backslash decodable', () => {
    const code = buildInstallCode('a\\"b', false) ?? '';
    const literal = /_monolyticsSettings = (\{.*?\});/.exec(code)?.[1] ?? '';

    expect(literal).toBe(
      '{"domainCode":"a\\\\\\u0022b","installSource":"astro"}',
    );
    expect(JSON.parse(literal)).toStrictEqual({
      domainCode: 'a\\"b',
      installSource: 'astro',
    });
  });
});
