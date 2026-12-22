<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/ai.svg" width="176" height="176" alt="Curlytail AI">

# @curlytail/ai

</div>

The AI, a module of the studio: widgets, layouts, a site's look and a library's own blocks made from words.

In the docs: [The AI](https://curlytail-docs.pages.dev/studio-package/the-studio/ai), and
[the `curlytail-ai` command](https://curlytail-docs.pages.dev/ai-command/getting-started/introduction) that runs it.

| Entry        | What it is                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `./requests` | What the AI is asked and what its answers are held to, with no Vue and no Node                  |
| `./studio`   | Its studio part (`defineModule`): the prompt, Match a website, the ask boxes and Settings → AI  |
| `./server`   | Its server part, the default export, which hands a build on to a Curlytail AI; safe in a Worker |
| `./node`     | The AI's routes in Node, a library built with no page open, and an agent's tools                |

## Changing it

- **One loop asks.** `askUntilItFits` is used by the studio's prompt, a headless build and `eval` alike, so an answer
  gets the same tries and checks wherever it's asked for: up to `MAX_ATTEMPTS`, each told what was wrong with the last.
- **The schema narrows, the checks decide.** The schema (`createEditSchema`, `createWidgetsSchema`) lists only the
  kit's blocks and props, and binds only to its sources and `item`, `repeat`, `state` and `props`. It can't hold a
  component made in the same answer, a slot's rules or a prop's value, so the kit's own checks run on every answer.
- **Advice is said once,** of an answer that's otherwise right (`narrowAdvice`, `spacingAdvice` and the rest), never
  as a failure.
- **New widgets** are admitted (`admit`) at the version the studio writes. Each is held to the kit, to the library's
  components and the answer's own, to ids no other widget has, to the order widgets are picked in, and to a sample.
- **A sample** must have a key no other sample has, and its widget must be the first whose match takes it.
- **A layout** naming a widget or variant the library hasn't got is asked again, never trimmed, as that would leave
  the page short. A changed layout keeps its id, name, pages, variants and widths.
- **A block** is always one file of plain JavaScript defining a web component, drawn from `STABLE_TOKENS` in its
  shadow. Its text is held first (nothing imported, fetched or touched outside it), then the block it exports: one
  block, named `Ai…` and `ai-…`, in the AI blocks group, with a default for each prop.
- **The model** for each job is in one table, `MODELS` (`src/node/models.ts`). `./node` runs `claude -p` on the
  machine's own login, or `codex` with `CURLYTAIL_AI=codex`.
- **`./server` imports nothing of Node.** A Worker can't run a model, so it only hands `/api/ai/build` and its status
  to the Curlytail AI the request names (`ai: { url, token }`), with the caller's login.
- **A headless build** (`createBuilder`) loads the library's app where it's installed (`kitFromApp`), so it's built
  with the kit the studio edits it with, not a copy of the app's source. It then asks, saves the drafts with the look
  and samples, lays out the site, and publishes when asked.
