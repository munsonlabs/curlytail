# Changesets

Every change to what a published package ships needs a changeset: a small file in this folder naming the packages it
touches, the bump level, and the line that will appear in their changelogs. Releases are driven by
[Changesets](https://github.com/changesets/changesets), as in `munsonlabs/packages`.

- The published packages are `@curlytail/core`, `@curlytail/sdk`, `@curlytail/pegboard`, `@curlytail/studio` and
  `@curlytail/ai-cli`. A change to a package the studio carries (the editor, the server, a module) is the studio's.
- A private one needs none, as Changesets leaves it alone (`privatePackages` in `config.json`): it's never versioned
  and never tagged.

## Writing one

```bash
npx changeset   # asks which packages changed, how much (patch, minor, major) and what to say; writes the file
```

Commit it alongside the code, so a reviewer sees the bump level and the changelog entry in the same diff as the change
itself. While a package is below 1.0, a change that breaks what an app wrote is `minor`, and anything else is `patch`.

A summary is one short line: a plain sentence saying what an app can now do, or what changed for it.

One changeset per package wherever the change is separable. A single file may name several packages, but its summary
is copied verbatim into every changelog it touches, so a shared entry leaves each package's users reading about
packages they do not use.

Not everything needs one. Changes to the docs, the playground, tests or build config ship with whatever release comes
next, because nothing an app uses has changed.

## Releasing

Each push to `main` runs Release (`.github/workflows/release.yml`). It runs CI first. Then, once the repository
variable `PUBLISH_PACKAGES` is `true`, the changesets waiting here open (or refresh) a **Version Packages** pull request.
It runs `npm run version-packages`, which turns them into version bumps and each package's `CHANGELOG.md`, deletes them,
and updates the lockfile.

Merging that pull request publishes to npm every public package whose version npm hasn't got:

- from the `dist` CI built and tested on that commit, downloaded and never built again;
- each with npm's provenance: which commit and run made it;
- one run at a time, as one waits for another on `main`.

A `private` package is left as it is, with no version and no changelog, and is never published.

Five packages are public, and the rest are private:

- `@curlytail/core` and `@curlytail/sdk`, what an app installs;
- `@curlytail/pegboard`, the UI kit;
- `@curlytail/studio`, the studio as one bundle carrying the editor, the server and the modules, an entry each;
- `@curlytail/ai-cli` (`apps/ai`), the AI's command as one bundle carrying what isn't on npm yet.

Each one's first changeset waits here, so their first release is a Version Packages pull request, never a `0.0.0`
published as it is.

The five are one `fixed` group in `config.json`: a release moves them all to the same version, so they're installed
together. Between them:

- a dependency is a caret on the current version (the sdk's `"@curlytail/core": "^0.0.0"`), which Changesets
  rewrites on each release;
- the studio's peers are `0.x`. A peer the new version leaves makes Changesets release a major, even below 1.0, so it
  stays in range (`onlyUpdatePeerDependentsWhenOutOfRange`) and the group keeps the versions together.

### Turning publishing on

Publishing is off until a person turns it on, so nothing reaches npm before the packages, the token and the person
are ready. Each step is set on the repository on GitHub, never in a file:

1. **Settings → Secrets and variables → Actions → Secrets**: `NPM_TOKEN`, an npm token that may publish the
   `@curlytail` packages. Without it, the release job stops and says so.
2. **Settings → Secrets and variables → Actions → Secrets** (optional): `CHANGESETS_TOKEN`, a token that may open pull
   requests, so the Version Packages pull request runs CI. With only the workflow's own token, it won't.
3. **Settings → Actions → General → Workflow permissions**: Allow GitHub Actions to create and approve pull requests.
4. **Settings → Secrets and variables → Actions → Variables**: `PUBLISH_PACKAGES`, `true`. Set it last, as it's the
   switch.

A package becomes public by dropping `"private": true` and saying `"publishConfig": { "access": "public" }` and its
`repository` (`buildtools/test/release.spec.ts` holds every public package to both).

Previews come before a release, and need no changeset:

- Each green push to a branch, and each pull request as it opens, publishes every public package to
  [pkg.pr.new](https://pkg.pr.new), at an address for that commit an app can install from.
- The [pkg.pr.new GitHub App](https://github.com/apps/pkg-pr-new) must be installed on the repository.
- `main` is previewed too, at `@main`, but only while `PUBLISH_PACKAGES` isn't `true`. From then on, npm has main's
  packages.
