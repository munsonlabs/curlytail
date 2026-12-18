# Changesets

Every change that affects a package needs a changeset: a small file in this folder naming the packages it touches, the
bump level, and the line that will appear in their changelogs. Releases are driven by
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
`PUBLISH_PACKAGES` is `true`, the changesets waiting here open (or refresh) a **Version Packages** pull request. It runs `npm run version-packages`, which turns them into version bumps
and each package's `CHANGELOG.md`, deletes them, and updates the lockfile. Merging that pull request publishes, to npm,
every public package whose version moved, from the build CI made. A `private` package is versioned and gets its
changelog, but is never published. `@curlytail/core` and `@curlytail/sdk` are public, what an app installs,
`@curlytail/pegboard`, the UI kit, and `@curlytail/ai-cli` (`packages/ai-cli`), the AI's command as one bundle carrying what
isn't on npm yet; the rest are private. Their first changeset waits here, so their first release is a Version Packages pull request, never a
`0.0.0` published as it is.

Before a package is published:

- The repository variable `PUBLISH_PACKAGES` is `true` (Settings → Secrets and variables → Actions → Variables).
- It drops `"private": true` and says `"publishConfig": { "access": "public" }`.
- The repository has an `NPM_TOKEN` secret that may publish it. A `CHANGESETS_TOKEN` (a token that may open pull
  requests) lets the Version Packages pull request run CI; with only the workflow's own token it won't.
- Settings → Actions → General allows GitHub Actions to create pull requests.

Previews come before a release, and need no changeset: each green push to a branch (and each pull request as it
opens) publishes every public
package to [pkg.pr.new](https://pkg.pr.new), at an address for that commit an app can install from. The
[pkg.pr.new GitHub App](https://github.com/apps/pkg-pr-new) must be installed on the repository. `main` is
previewed too, at `@main`, only while `PUBLISH_PACKAGES` isn't `true`: from then on npm has main's packages.
