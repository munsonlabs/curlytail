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

`@munsonlabs/shipkit` is a copy, released from `munsonlabs/packages`, never here, so it's ignored (`config.json`).

## Releasing

The changesets wait here until a release, which runs `npx changeset version` (in the **Version Packages** pull request,
once the release workflow is in): it turns them into version bumps and each package's `CHANGELOG.md`, and deletes
them; `npm install --package-lock-only` then updates the lockfile. Every package is `private` for now, so nothing is
published.
