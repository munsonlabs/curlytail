# sdk/src/extensions

The `./extensions` entry: a kit extension zipped for uploading, and one sent to be kept checked. What an extension is
and where it lives is core's (`@curlytail/core/extensions`), as a page loads one. For a user:
[Kit extensions](https://curlytail-docs.pages.dev/guide/guides/kit-extensions).

| File        | What it does                                                                        |
| ----------- | ----------------------------------------------------------------------------------- |
| `bundle.ts` | `extensionBundle(files)`: a build's files found as a bundle, and `bundleProblem`    |
| `zip.ts`    | `unzipExtension(zip)` and `zipExtension(files)`: a bundle from a zip, and back      |
| `index.ts`  | The entry: `bundleProblem`, `unzipExtension`, `zipExtension` and the bundle's types |

## Changing it

- It imports nothing of Vue, so a server, a script or the studio's page runs it alike.
- What a file can get wrong (not a zip, no module, too big, too many files) is answered as a problem, never thrown.
  `bundleProblem` checks a bundle sent to be kept, as anything can send it.
- `unzipExtension` counts each file against the limits from what the zip says of it, before any is unpacked.
