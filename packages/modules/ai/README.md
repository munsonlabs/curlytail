<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/ai.svg" width="176" height="176" alt="Curlytail AI">

# @curlytail/ai

</div>

The AI, a module of the studio: widgets, layouts, a site's look and a library's own blocks made from words.

In the docs: [The AI](https://curlytail-docs.pages.dev/studio-package/the-studio/ai), and
[the `curlytail-ai` command](https://curlytail-docs.pages.dev/ai/getting-started/introduction) that runs it.

| Entry        | What it is                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------- |
| `./requests` | What the AI is asked and what its answers are held to, with no Vue and no Node                 |
| `./studio`   | Its studio part (`defineModule`): the prompt, Match a website, the ask boxes and Settings → AI |
| `./server`   | Its server part: the AI on the Claude API where the API holds a key, safe in a Worker          |
| `./node`     | The AI's routes in Node, a library built with no page open, and an agent's tools               |

## Changing it

- **One loop asks.** `askUntilItFits` is used by the studio's prompt, a headless build and `eval` alike, so an answer
  gets the same tries and checks wherever it's asked for: up to `MAX_ATTEMPTS`, each told what was wrong with the last.
- **Every place in the studio asks alike,** through `useGenerated`, shown in `AskThread`: its steps, Stop, then Keep,
  Discard or Try another. The buttons are Generate, Stop, Keep, Discard and Try another wherever it's asked.
- **The schema narrows, the checks decide.** The schema (`createEditSchema`, `createWidgetsSchema`) lists only the
  kit's blocks and props, and binds only to its sources and `item`, `repeat`, `state` and `props`. It can't hold a
  component made in the same answer, a slot's rules or a prop's value, so the kit's own checks run on every answer.
- **What each answer is held to** (new widgets, a sample, a layout, a block) is in `src/requests/README.md`, beside
  the checks.
- **The model** for each job is in one table, `MODELS` (`src/node/models.ts`). `./node` runs `claude -p` on the
  machine's own login, or `codex` with `CURLYTAIL_AI=codex`.
- **`./server` imports nothing of Node**, only the Claude API's SDK, which fetches. With `ANTHROPIC_API_KEY` set, it
  answers the AI's calls itself (`src/hosted/`). A build, which runs for minutes, it hands to the Curlytail AI the
  request names (`ai: { url, token }`), with the caller's login.
- **A headless build** (`createBuilder`) loads the library's app where it's installed (`loadAppInNode`), so it's built
  with the kit the studio edits it with, not a copy of the app's source. It then asks, saves the drafts with the look
  and samples, lays out the site, and publishes when asked.
