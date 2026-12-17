# ai/src/studio/connect

| File             | What it is                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `aiClient.ts`    | `createAiClient({ url, token })`: an AI's routes (`CALLS`) and its ping, each call stopped by a signal and told its progress as NDJSON when it asks; a failure thrown in the AI's sentence |
| `connection.ts`  | `useAiConnection`: this browser's connection to a Curlytail AI on someone's machine, checked as it's made and kept between visits, marked when it stops answering                          |
| `AiSettings.vue` | Settings → AI: whether the studio's own server answers, and connecting one with its address and token                                                                                      |
