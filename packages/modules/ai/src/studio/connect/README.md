# ai/src/studio/connect

| File             | What it is                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `aiClient.ts`    | `createAiClient({ url, token })`: an AI's routes (`CALLS`) and its ping, or the API's (`send`) |
| `connection.ts`  | `useAiConnection`: this browser's connection to a Curlytail AI on someone's machine            |
| `AiSettings.vue` | Settings → AI: whether the API answers the AI itself (Hosted), and connecting an AI            |

**`aiClient.ts`.** Each call can be stopped by a signal, and always asks to hear its progress as NDJSON, so a long one
is never a quiet wait. A failure is thrown in the AI's own sentence. The API's own is reached with the studio's login,
through its client's `raw`, at `HOSTED_CALLS`.

**`AiSettings.vue`** says **Hosted** where the API answers the AI itself, with today's tokens against the limit.

**`connection.ts`.** The connection is checked as it's made and kept between visits. It's marked when the AI stops
answering. `connectLocal` connects the AI a studio on this machine names (`localAi`), unless this browser has another.
