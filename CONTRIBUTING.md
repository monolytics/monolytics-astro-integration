# Contributing

## Develop

Use the Node.js version in `.node-version`.

```sh
npm ci
npm run lint       # Prettier and ESLint
npm run typecheck
npm test           # Vitest with 100% coverage
npm run build      # compiles package/src to package/dist
npm run smoke      # packs the package and runs it from the tarball
```

Pull requests run the same steps in `.github/workflows/check.yml`.

## Release

`@monolytics/astro` goes to npm from a release tag `vX.Y.0` through
[`release.yml`](.github/workflows/release.yml). The workflow uses npm
[trusted publishing](https://docs.npmjs.com/trusted-publishers): npm trusts
that workflow file in the `npm-release` environment and gives it a
short-lived token, so no npm token is stored anywhere, and npm adds a
provenance statement to each version.

1. In a pull request, set the new version in `package/package.json` and add
   its notes at the top of `package/CHANGELOG.md`. Each release
   is a minor version (`X.Y.0`); a fix ships as the next minor.
2. After it merges and the checks on `main` pass, tag the merge commit
   `vX.Y.0` and push the tag.
3. The workflow checks that the tag is `vX.Y.0`, is on `main` and matches
   `package/package.json`, runs the lint, type check and tests, then builds,
   smoke-tests the packed tarball and publishes.

### First version

npm lets a package take a trusted publisher only after the package exists.
So a maintainer published `0.1.0` by hand with two-factor authentication and
no `v0.1.0` tag, then set the trusted publisher on npmjs.com
(`@monolytics/astro` → Settings → Trusted publishing → GitHub Actions):

| Field                | Value                          |
| -------------------- | ------------------------------ |
| Organization or user | `monolytics`                   |
| Repository           | `monolytics-astro-integration` |
| Workflow filename    | `release.yml`                  |
| Environment name     | `npm-release`                  |
| Allowed actions      | `npm publish`                  |

The first release through the workflow is `v0.2.0`. The repository's
`npm-release` environment admits only `v*.*.0` tags.
