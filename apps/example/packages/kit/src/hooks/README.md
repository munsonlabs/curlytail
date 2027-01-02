# kit/src/hooks

The kit's two hooks ([Kits and sources](https://curlytail-docs.pages.dev/core/concepts/kits-and-sources#the-rules)).

| File         | What it holds                                                                                |
| ------------ | -------------------------------------------------------------------------------------------- |
| `paywall.ts` | `paywall`, the kit's `guard`: what a reader who doesn't subscribe may do with a locked story |
| `track.ts`   | `track`: a story seen and a tap, sent to the app's analytics                                 |

- **`paywall.ts`.** A reader who doesn't subscribe may save, share and follow a locked story, but not have it. A locked
  story the app opens on a screen of its own stays shut, and one with none asks the app (`mayView`), which shows its
  paywall.
- A tap on another story is guarded by that story's lock. `track.ts` says whether the guard stopped a tap, and sends a
  paywall hit when it did.
