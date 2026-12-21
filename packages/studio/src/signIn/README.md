# studio/src/signIn

Signing a person in with the studio's OIDC provider, any that speaks the standard, before the studio reads anything.

| File         | What it is                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------- |
| `signIn.ts`  | `signIn({ issuer, clientId, audience })`: the code flow with PKCE, answering the `Session`  |
| `session.ts` | The session as the app provides it to every page (`SESSION`), and `useSession()` to read it |

`signIn` uses `oidc-client-ts`. When nobody's signed in here, it sends the page to the provider and back to the page it
was on. The token is kept for this tab (`sessionStorage`), and renewed with its refresh token `renewBefore` (60) seconds
before it runs out.

A refusal from the provider comes back as `{ problem }`, never sent to the provider again. The provider's answer is
taken out of the address first, so a reload never reads it twice.

The `Session` it answers in `{ session }` has `headers()`, `person()`, `signInAgain()` and `signOut()`. Signing out signs out at the
provider too, where it has an end-session endpoint. `useSession()` gives nothing when the studio signs nobody in.
