# ai/src/studio/connect

| File             | What it is                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| `aiClient.ts`    | `createAiClient({ url, token })`: an AI's routes (`CALLS`) and its ping                                   |
| `connection.ts`  | `useAiConnection`: this browser's connection to a Curlytail AI on someone's machine                       |
| `AiSettings.vue` | Settings → AI: whether the studio's own server answers (a dev server does), and connecting a Curlytail AI |

**`aiClient.ts`.** Each call can be stopped by a signal. When it asks, it's told its progress as NDJSON. A failure is
thrown in the AI's own sentence.

**`connection.ts`.** The connection is checked as it's made and kept between visits. It's marked when the AI stops
answering.
