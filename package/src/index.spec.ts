import { describe, expect, it, vi } from 'vitest';

import monolytics, { addInstallCode, type MonolyticsOptions } from './index.js';
import { buildInstallCode } from './install-code.js';

const runSetup = (options: MonolyticsOptions) => {
  const injectScript = vi.fn();
  const warn = vi.fn();
  addInstallCode(options)({ injectScript, logger: { warn } });
  return { injectScript, warn };
};

describe('monolytics', () => {
  it('names the integration after its package and runs at config setup', () => {
    const integration = monolytics({ domainCode: 'abc' });

    expect(integration.name).toBe('@monolytics/astro');
    expect(Object.keys(integration.hooks)).toStrictEqual([
      'astro:config:setup',
    ]);
  });

  it('puts the install code inline in the head of every page', () => {
    const { injectScript, warn } = runSetup({ domainCode: 'abc' });

    expect(injectScript).toHaveBeenCalledExactlyOnceWith(
      'head-inline',
      buildInstallCode('abc', false),
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('starts pages with tracking off when waiting for cookie consent', () => {
    const { injectScript } = runSetup({
      domainCode: 'abc',
      waitForCookieConsent: true,
    });

    expect(injectScript).toHaveBeenCalledExactlyOnceWith(
      'head-inline',
      buildInstallCode('abc', true),
    );
  });

  it('adds nothing and warns while the domain code is empty', () => {
    const { injectScript, warn } = runSetup({ domainCode: ' ' });

    expect(injectScript).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      'domainCode is empty, so no page gets the Monolytics code.',
    );
  });

  it('warns instead of failing when astro add writes the call without options', () => {
    const injectScript = vi.fn();
    const warn = vi.fn();
    addInstallCode()({ injectScript, logger: { warn } });

    expect(injectScript).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledOnce();
  });

  it('warns instead of failing when the domain code is missing', () => {
    const { injectScript, warn } = runSetup({});

    expect(injectScript).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledOnce();
  });
});
