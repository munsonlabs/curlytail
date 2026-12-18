# Publishing

`previews.ts` publishes every public package (one that isn't `private`) to pkg.pr.new, never npm, from the build CI
tested: those in `packages/`, and in `apps/` the AI command, `@curlytail/ai-cli`, one bundle. The Packages preview
workflow runs it on every green push, so one commit's packages install together (a run again for a commit already
previewed passes, as pkg.pr.new never replaces one):

```sh
npm install https://pkg.pr.new/munsonlabs/curlytail/@curlytail/core@<commit>
npx https://pkg.pr.new/munsonlabs/curlytail/@curlytail/ai-cli@<commit> serve --origin https://studio.example.com
```

CI's build uploads each package's `dist/` and `packages/ai-cli/dist/` as one artifact, kept where each is from the repo's root,
which the workflows that publish download there.

Publishing to npm is Changesets', in the Release workflow, from the same downloaded build, and off until a person sets
the repository variable `PUBLISH_PACKAGES` to `true` and an `NPM_TOKEN` secret (`.changeset/README.md`, Turning
publishing on). `buildtools/test/release.spec.ts` holds the workflow to that.
