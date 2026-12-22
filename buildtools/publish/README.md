# Publishing

`previews.ts` publishes every public package (one that isn't `private`) to pkg.pr.new, never npm, from the build CI
tested, with the `pkg-pr-new` the lockfile pins. That's those in `packages/`: core, the sdk, pegboard, the studio, and
the AI command, `@curlytail/ai-cli`, as one bundle.

The Packages preview workflow runs it on every green push, so one commit's packages install together. Running it again
for a commit already previewed passes and prints its addresses, as pkg.pr.new never replaces one. pkg.pr.new then
neither comments nor moves `@<branch>`, so on `main` it warns that `@main` wasn't moved.

```sh
npm install https://pkg.pr.new/munsonlabs/curlytail/@curlytail/core@<commit>
npx https://pkg.pr.new/munsonlabs/curlytail/@curlytail/ai-cli@<commit> serve --origin https://studio.example.com
```

The studio's peers aren't on npm before the first release, so its preview is installed with theirs, of one commit:

```sh
npm install https://pkg.pr.new/munsonlabs/curlytail/@curlytail/{studio,core,sdk,pegboard}@<commit> vue
```

CI's build uploads each package's `dist/` as one artifact, once `buildtools/checks/packages.ts` finds each package
ships it. Its root is `packages/`, the folder every path shares, so the workflows that publish download it there. They
run the check again before publishing.

Publishing to npm is Changesets' job, in the Release workflow, from the same downloaded build. It's off until a person
sets the repository variable `PUBLISH_PACKAGES` to `true` and an `NPM_TOKEN` secret (`.changeset/README.md`, Turning
publishing on). `buildtools/test/release.spec.ts` holds the workflow to that.
