# ai/src/studio/ask

The AI's ask boxes, each a part at one of the studio's places, so each is there only where its place is: a box needs the
page that has the place (the Layouts page is the layouts module's), and is gone with it. Each is `AskCard`, things to
start from under it (`PromptStarters`) until something's asked, and what's been asked under it (`AskThread`). What's
asked is saved to a library's drafts, so each is there only for who can change them (the host's `access`): home's asks
in only those libraries. On the Layouts and Extensions pages, the page says why someone can't (`cantChange`): the
box is there, locked, its placeholder saying who can, with nothing to start from.

| File                  | What it is                                                                                                                                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HomeAsk.vue`         | `home-ask`: what to make and in which library, sent to that library's overview to make (`?ask=`)                                                                                                                                              |
| `DraftAsk.vue`        | `draft-card`: on a widget's card on the overview, the editor opened on it with the prompt open, while the AI answers                                                                                                                          |
| `SampleAsk.vue`       | `draft-card-empty`: on a widget's card with no sample, Make a sample while the AI answers, one checked to be drawn by it (`askForSample`) added to the library's samples                                                                      |
| `LibraryAsk.vue`      | `library-ask`: new widgets, described or from a website, added to the drafts with their samples; kept, a library built from a site gets its front page laid out where the studio has layouts                                                  |
| `NewLayoutAsk.vue`    | `layouts-ask`: a new layout, described or like a site's front page; locked with `cantChange`                                                                                                                                                  |
| `LayoutAsk.vue`       | `layout-top`: Ask AI in the layout editor (⌘J), only while an AI that makes layouts answers (asked before it's drawn, so its bar is drawn as wide as it stays), pressed while it's open, the open layout changed through the editor's `apply` |
| `BlockAsk.vue`        | `extensions-ask`: a new block written as a web component, tried, drawn in a sandboxed frame, then asked again, kept in the library's AI blocks extension or discarded; asked at once when sent here (`?ask=`); locked with `cantChange`       |
| `AskCard.vue`         | pegboard's `PromptField` as a card, the studio's paw walking behind it (`MarkTrail`), Curlytail's unless its branding gives one, and where to connect an AI when none answers; `locked`, a field that can't be typed in                       |
| `AskThread.vue`       | pegboard's `PromptThread` over a run log, Keep and Discard on what's waiting, and what the kit couldn't draw sent to the Extensions page to be built as a block                                                                               |
| `starters.ts`         | What to start from (widgets, layouts, blocks; the app's own `ai.suggestions` first), and what's typed as it's asked (`widgetsPrompt`, `layoutPrompt`)                                                                                         |
| `libraryForAi.ts`     | A library as the AI's asked about it: its kit with its components, its samples and feeds, its widgets                                                                                                                                         |
| `blockTrial.ts`       | `tryBlock`: a block's code run in a frame sandboxed to scripts alone, drawn with its defaults in the library's look, what it exports and what went wrong told back by message; `trialPage`, `lookCss`                                         |
| `BlockTrialFrame.vue` | The block drawn in such a frame, as tall as it draws                                                                                                                                                                                          |
| `aiBlocks.ts`         | `keepAiBlock`: a block kept with the library's others in one extension (`ai-blocks`), read back, zipped and added in place of the one before                                                                                                  |
