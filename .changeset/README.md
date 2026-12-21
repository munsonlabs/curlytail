# Changesets

Every change to what a published package ships needs a changeset: a small file in this folder naming the packages it
touches, the bump level, and the line that will appear in their changelogs. The published packages are
`@curlytail/core`, `@curlytail/sdk`, `@curlytail/pegboard` and `@curlytail/ai-cli`; a private one needs none, as
Changesets leaves it alone (`privatePackages` in `config.json`: never versioned, never tagged). Releases are driven by
[Changesets](https://github.com/changesets/changesets), as in `munsonlabs/packages`.

## Writing one

```bash
npx changeset   # asks which packages changed, how much (patch, minor, major) and what to say; writes the file
```

Commit it alongside the code, so a reviewer sees the bump level and the changelog entry in the same diff as the change
itself. While a package is below 1.0, a change that breaks what an app wrote is `minor`, anything else `patch`.

A summary is one short line: a plain sentence saying what an app can now do, or what changed for it.

One changeset per package wherever the change is separable. A single file may name several packages, but its summary
is copied verbatim into every changelog it touches, so a shared entry leaves each package's users reading about
packages they do not use.

Not everything needs one. Changes to the docs, the playground, tests or build config ship with whatever release comes
next, because nothing an app uses has changed.

## Releasing

Each push to `main` runs Release (`.github/workflows/release.yml`): CI, then, once the repository variable
`PUBLISH_PACKAGES` is `true`, the changesets waiting here open (or refresh) a **Version Packages** pull request. It runs
`npm run version-packages`, which turns them into version bumps and each package's `CHANGELOG.md`, deletes them, and
updates the lockfile. Merging that pull request publishes, to npm, every public package whose version npm hasn't got,
from the `dist` CI built and tested on that commit (downloaded, never built again), each with npm's provenance: which
commit and run made it. A `private` package is left as it is: no version, no changelog, never published. One run waits
for another on `main`, so two never publish at once.

`@curlytail/core` and `@curlytail/sdk` are public, what an app installs, `@curlytail/pegboard`, the UI kit, and
`@curlytail/ai-cli` (`packages/ai-cli`), the AI's command as one bundle carrying what isn't on npm yet; the rest are private.
Each one's first changeset waits here, so their first release is a Version Packages pull request, never a `0.0.0` published
as it is. A package that only peers on one that moved is left as it is while the new version is in its range
(`onlyUpdatePeerDependentsWhenOutOfRange`): Changesets would otherwise make it a major.

### Turning publishing on

Off until a person turns it on, so nothing reaches npm before the packages, the token and the person are ready. Each is
set on the repository on GitHub, never in a file:

1. **Settings → Secrets and variables → Actions → Secrets**: `NPM_TOKEN`, an npm token that may publish the
   `@curlytail` packages. Without it, the release job stops and says so.
2. **Settings → Secrets and variables → Actions → Secrets** (optional): `CHANGESETS_TOKEN`, a token that may open pull
   requests, so the Version Packages pull request runs CI; with only the workflow's own token it won't.
3. **Settings → Actions → General → Workflow permissions**: Allow GitHub Actions to create and approve pull requests.
4. **Settings → Secrets and variables → Actions → Variables**: `PUBLISH_PACKAGES`, `true`. Last, as it's the switch.

A package becomes public by dropping `"private": true` and saying `"publishConfig": { "access": "public" }` and its
`repository` (`buildtools/test/release.spec.ts` holds every public package to both).

Previews come before a release, and need no changeset: each green push to a branch (and each pull request as it
opens) publishes every public
package to [pkg.pr.new](https://pkg.pr.new), at an address for that commit an app can install from. The
[pkg.pr.new GitHub App](https://github.com/apps/pkg-pr-new) must be installed on the repository. `main` is
previewed too, at `@main`, only while `PUBLISH_PACKAGES` isn't `true`: from then on npm has main's packages.
