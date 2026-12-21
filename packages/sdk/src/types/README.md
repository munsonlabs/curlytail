# sdk/src/types

What the server's routes answer with, as the client reads it: the shapes server and client share. `./api` exports them.

| File       | What it is                                                                       |
| ---------- | -------------------------------------------------------------------------------- |
| `index.ts` | A library, its revisions and history, its images and fonts, as the routes answer |

- **A library** is `id`, `name` and `createdAt`. It has shapes as listed (its widgets counted), trashed (when, and kept
  until when) and summed up (its drafts, samples, look, webviews and modules' parts).
- **Revisions** are those of its drafts, look and layouts.
- **History** is a snapshot, and a library's list of them.
- **An image** has a shape as kept and as listed. A library's fonts have one too.
