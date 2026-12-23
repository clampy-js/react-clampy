# Maintainer notes

## Local workflow

This package uses pnpm 10.8.1 and Node 24 in CI. From the repository root:

```bash
pnpm install
pnpm test
pnpm build
pnpm verify:package
pnpm exec playwright install chromium
pnpm test:browser
pnpm audit
```

`pnpm dev` starts the Vite demo. The library build keeps the historical public
files `dist/index.js` (CommonJS) and `dist/index.es.js` (ES module), while
React, ReactDOM, and prop-types remain peer dependencies and are externalized.

## Release status

The local package metadata still says `1.0.0`, while npm latest is `1.3.0`.
This is a historical version mismatch observed during modernization. No tag,
release staging, or npm publish was performed. The core project's npm OIDC
configuration was not verified, so this wrapper should not be assumed to be
publishable until that setup is checked separately.

There is intentionally no publish workflow in this change. A future release
should first decide the version, verify npm trusted publishing/OIDC, inspect the
packed archive, and obtain maintainer approval before publishing.

## Audit follow-up

`pnpm audit` reported one high-severity transitive development-tool finding:
`parse5@7.3.0`, reached through `jsdom`, has GHSA-wp8c-jm64-5g84 / CVE-2026-133245
and is fixed in `parse5 >=8.1.1`. It is not part of the published runtime
archive. Keep this in the release checklist and address it through compatible
dependency updates; do not force major updates solely to make the audit output
empty.

The production dependency audit is currently clean (0 vulnerabilities across 9
runtime dependencies).
