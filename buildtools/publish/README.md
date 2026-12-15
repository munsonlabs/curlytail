# Publishing

`previews.ts` publishes every public package (one that isn't `private`) to pkg.pr.new, never npm, from the build CI
tested. The Packages preview workflow runs it on every green push, so one commit's packages install together (a run
again for a commit already previewed passes, as pkg.pr.new never replaces one):

```sh
npm install https://pkg.pr.new/munsonlabs/curlytail/@curlytail/core@<commit>
```

Publishing to npm is Changesets', in the Release workflow, and off until the repository variable `PUBLISH_PACKAGES` is
`true` (`.changeset/README.md`).
