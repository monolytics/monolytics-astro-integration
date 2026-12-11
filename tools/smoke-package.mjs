// Packs ./package, unpacks the tarball into an empty directory and runs the
// integration from it, as a site would after `npm install`: the
// `astro:config:setup` hook must add one head-inline script with the given
// domain code and the `astro` install source.
//
// Usage: node tools/smoke-package.mjs   (after `npm run build`)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const directory = mkdtempSync(join(tmpdir(), 'monolytics-astro-smoke-'));
try {
  const [packed] = JSON.parse(
    execFileSync(
      'npm',
      ['pack', './package', '--json', '--pack-destination', directory],
      { encoding: 'utf8' },
    ),
  );
  execFileSync('tar', [
    '-xzf',
    join(directory, packed.filename),
    '-C',
    directory,
  ]);
  const entry = pathToFileURL(join(directory, 'package', 'dist', 'index.js'));
  const { default: monolytics } = await import(entry.href);

  const scripts = [];
  const integration = monolytics({ domainCode: 'smoke-domain-code' });
  integration.hooks['astro:config:setup']({
    injectScript: (stage, code) => scripts.push({ stage, code }),
    logger: {
      warn: (message) => scripts.push({ stage: 'warn', code: message }),
    },
  });

  const [script] = scripts;
  const ok =
    integration.name === '@monolytics/astro' &&
    scripts.length === 1 &&
    script.stage === 'head-inline' &&
    script.code.includes('"domainCode":"smoke-domain-code"') &&
    script.code.includes('"installSource":"astro"') &&
    script.code.includes('https://cloud.monolytics.app/tracker.js');
  if (!ok) {
    console.error(`Smoke test failed: ${JSON.stringify(scripts)}`);
    process.exitCode = 1;
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
