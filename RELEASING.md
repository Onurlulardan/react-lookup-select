# Releasing react-lookup-select

Only a maintainer explicitly dispatching **Release to npm** can publish via CI. Pushes, pull requests, merges, tags and ordinary GitHub Release events never trigger an npm publish. The normal CI and Vercel website deployment remain automatic.

## 1. Configure npm Trusted Publishing (one time)

The workflow uses npm OIDC on a GitHub-hosted runner with Node 24. Trusted Publishing requires npm 11.5.1 or later and Node 22.14 or later. No permanent npm publish token is required.

Sign in to npmjs.com with an account that owns or maintains the package. Open the package settings, then **Trusted Publisher → GitHub Actions**:

| Field | Value |
| --- | --- |
| Organization or user | Onurlulardan |
| Repository | react-lookup-select |
| Workflow filename | release.yml |
| Environment name | npm |
| Allowed actions | npm publish |

In GitHub repository settings, configure the `npm` environment. Restrict deployment branches to main and optionally require a reviewer (subject to your GitHub plan). Use the same environment name on npm. Enable 2FA on your npm account.

Official instructions: [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

### If the package has never been registered

Trusted Publishing is configured in an existing package's settings. Check availability and ownership first:

```sh
npm login
npm whoami
npm view react-lookup-select versions --json
```

If the package is genuinely absent, establish ownership with the first manually authenticated publication of the validated tarball (or npm's staged first-publication flow). Complete steps 2 and 3 below first, download the validated artifact, then explicitly publish it with your own npm session:

```sh
npm publish ./react-lookup-select-X.Y.Z.tgz --access public
```

Replace X.Y.Z with the real version. Complete the 2FA prompt, create the matching GitHub Release manually, then configure Trusted Publishing for subsequent versions. If the package exists but is owned by someone else, stop; do not publish or attempt to claim its name. The workflow intentionally refuses an unregistered package rather than using a fallback token.

## 2. Prepare a release PR

Choose a SemVer based on the last actually published version and the public API changes. Breaking changes require a major release; new backward-compatible features require a minor release; fixes require a patch. The release workflow does not change versions or commit files.

From a feature branch, using the desired stable version instead of X.Y.Z:

```sh
npm version X.Y.Z --no-git-tag-version
npm --prefix website install --package-lock-only --ignore-scripts
```

Move the relevant notes under a new `## [X.Y.Z] - YYYY-MM-DD` heading in the root CHANGELOG.md. Keep the remaining Unreleased section for future changes. Commit package.json, both lockfiles if changed, and the changelog. Review the website and merge the release PR to main.

The website's changelog is generated from the root file. It identifies the documentation as source-based, and does not claim that the source version is already published.

## 3. Run the manual action

Open [Actions → Release to npm](https://github.com/Onurlulardan/react-lookup-select/actions/workflows/release.yml) → **Run workflow**. Select main. Enter the exact version committed in package.json.

- Leave **Publish** unchecked to validate only. This checks the library, installs the packed artifact into isolated React 18 and 19 consumers, checks both declaration formats and builds the website. Download the npm-package artifact to inspect it.
- When ready, run the workflow again with **Publish** checked. It requires matching versioned changelog notes, then publishes the same tested tarball, and finally creates a GitHub Release and version tag for the source commit. The publish job has OIDC permission; the GitHub Release job has repository-write permission; validation has neither.

A package version already present in npm or not newer than the stable latest is rejected. A failed GitHub Release step after a successful npm publish must be repaired by manually creating the tag/release for the workflow's source SHA; do not republish that version. npm versions are immutable.

## 4. Verify publication

```sh
npm view react-lookup-select version
npm view react-lookup-select dist-tags --json
npm view react-lookup-select@X.Y.Z dist.integrity
```

Confirm that the expected version is latest, inspect provenance on npm for the OIDC publication, and install the exact released version in a separate app. Check the website changelog and its API examples. The site is deployed from main independently of npm publishing.

Local pack validation (Node 24 recommended):

```sh
npm ci
npm run build
npm run check:package
```
