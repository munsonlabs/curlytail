# ai/src/studio/ask

The AI's ask boxes, each a part at one of the studio's places. So each is there only where its place is: a box needs the
page that has the place (the Layouts page is the layouts module's), and is gone with it.

Each box is an `AskCard`, with things to start from under it (`PromptStarters`) until something's asked, and then
what's been asked (`AskThread`). What's asked is saved to a library's drafts, so each box is there only for whoever can
change them (the host's `access`). Home asks only in those libraries. On the Layouts and Extensions pages, the page says
why someone can't (`cantChange`). The box is there but locked, its placeholder saying who can, with nothing to start
from.

| File                  | What it is                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| `HomeAsk.vue`         | `home-ask`: what to make and in which library, sent to that library's overview to make (`?ask=`)      |
| `DraftAsk.vue`        | `draft-card`: on a widget's card on the overview, the editor opened on it with the prompt open        |
| `SampleAsk.vue`       | `draft-card-empty`: Make a sample, on a widget's card with no sample                                  |
| `LibraryAsk.vue`      | `library-ask`: new widgets, described or from a website, added to the drafts with their samples       |
| `NewLayoutAsk.vue`    | `layouts-ask`: a new layout, described or like a site's front page; locked with `cantChange`          |
| `LayoutAsk.vue`       | `layout-top`: Ask AI in the layout editor (⌘J), changing the open layout                              |
| `BlockAsk.vue`        | `extensions-ask`: a new block, written as a web component, tried and kept or discarded                |
| `AskCard.vue`         | pegboard's `PromptField` as a card, with the studio's paw walking behind it (`MarkTrail`)             |
| `AskThread.vue`       | pegboard's `PromptThread` over a run log, with Keep and Discard on what's waiting                     |
| `starters.ts`         | What to start from (widgets, layouts, blocks), and what's typed as it's asked                         |
| `libraryForAi.ts`     | A library as the AI's asked about it: its kit with its components, its samples and feeds, its widgets |
| `blockTrial.ts`       | `tryBlock`: a block's code run in a sandboxed frame, to see what it exports; `trialPage`, `lookCss`   |
| `BlockTrialFrame.vue` | The block drawn in such a frame, as tall as it draws                                                  |
| `aiBlocks.ts`         | `keepAiBlock`: a block kept with the library's others in one extension (`ai-blocks`)                  |

- **`LayoutAsk.vue`** asks whether an AI that makes layouts answers before it's drawn, so its bar is drawn as wide as
  it stays. It changes the open layout through the editor's `apply`.
- **A block's trial** is a frame sandboxed to scripts alone, drawing the block with its defaults in the library's look.
  It tells back, by message, what the code exports and what went wrong.
- `keepAiBlock` reads the `ai-blocks` extension back, zips it with the new block, and adds it in place of the old one.
- The paw is Curlytail's unless the studio's branding gives one. The app's own `ai.suggestions` come first.
