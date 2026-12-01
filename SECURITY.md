# Security policy

## Supported versions

Security fixes target the latest stable version available on npm and the current `main` branch. Earlier releases are outside the support window. See the [npm version history](https://www.npmjs.com/package/react-lookup-select?activeTab=versions) for published versions.

## Private reporting

Use [GitHub's private vulnerability reporting form](https://github.com/Onurlulardan/react-lookup-select/security/advisories/new). Include affected versions, the environment, the impact, and the information needed to investigate. Remove credentials and personal data before sending.

Please keep the report private while maintainers investigate and coordinate a fix and disclosure with you.

## Dependency reviews

From the repository root, install both locked graphs with `npm ci` and `npm --prefix website ci`. Run:

```sh
npm audit --json
npm audit --omit=dev --json
npm --prefix website audit --json
npm --prefix website audit --omit=dev --json
```

Review the actual locked versions and parent paths against the advisory and upstream fix. Check whether the dependency runs in the published library, browser bundle, local tooling, build, or deployed server. Prefer supported upstream upgrades and verify with clean installs and CI. CI and release validation fail on high or critical findings or an audit request failure. Any exception requires maintainer approval, the exact advisory and scope, a mitigation, an owner, and an expiry date.
