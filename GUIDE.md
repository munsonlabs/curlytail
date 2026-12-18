# Following the tutorial

What to open and what to run for each chapter. Your code always lives in this repo, on `main`. The tutorial only
teaches and tests it.

## Once

```sh
# from inside curlytail/
git worktree add ../curlytail-tutorial tutorial
cd ../curlytail-tutorial && npm install
npm run dev            # the tutorial site, http://localhost:5300
```

The tutorial's `workspace` folder is a link to this repo (`../curlytail`), so its tests check your real code.

## Each chapter

1. Drag the chapter's ticket to **In progress** on the board.
2. In `curlytail/`, make a branch named for the ticket: `git checkout -b 11-widget-json`.
3. Read the chapter on the site. Write its code in `curlytail/`, in the folders and files the chapter names.
4. In `curlytail-tutorial/`, run `npm run check N` until it's green. It runs every earlier chapter's tests too.
5. Open the ticket's **Reference** links and compare them with yours.
6. Run `gh pr create`, answer the ticket's "Understand it" questions in the PR, then merge.
7. Repeat for the chapter's other ticket, if it has one.

Stuck? Run `npm run check N -- --solution` to watch the reference solution pass, or look at `solutions/mNN/`.

## The chapters

| Ch. | Chapter            | Tickets  | Check            | Try it                     |
| --- | ------------------ | -------- | ---------------- | -------------------------- |
| 0   | Setup              | #1       | `npm run check 0`  |                            |
| 1   | A widget is JSON   | #11, #12 | `npm run check 1`  |                            |
| 2   | Reading values     | #13      | `npm run check 2`  |                            |
| 3   | Kits and sources   | #14, #15 | `npm run check 3`  |                            |
| 4   | Actions            | #16      | `npm run check 4`  |                            |
| 5   | Conditions         | #17, #18 | `npm run check 5`  |                            |
| 6   | Variants           | #19      | `npm run check 6`  |                            |
| 7   | Repeat and slots   | #20, #21 | `npm run check 7`  |                            |
| 8   | Validation         | #22, #23 | `npm run check 8`  |                            |
| 9   | Tokens and themes  | #24, #25 | `npm run check 9`  |                            |
| 10  | Publishing         | #26–#28  | `npm run check 10` | `npm run app feed`         |
| 11  | Versions           | #29      | `npm run check 11` | `npm run app feed`         |
| 12  | A tiny editor      | #30, #31 | `npm run check 12` | `npm run app studio`       |
| 13  | Going live         | #149, #150 | `npm run check 13` | `npm run app live`       |
| 14  | Working locally    | #62, #65, #47, #113, #114 | `npm run check 14` | `npm run app local` |
| 15  | Saving work        | #55, #56, #61, #57, #58, #59, #60, #66, #63, #67 | `npm run check 15` | `npm run app local` |
| 16  | The studio app     | #33–#36, #39, #43, #49, #80–#88, #92, #90, #91, #93, #64, #94–#99, #72, #156, #155 | `npm run check 16` | `npm run app local` |
| 17  | Inspector and layouts | #38, #40–#42, #51, #100–#108, #89 | `npm run check 17` | `npm run dev` (its live part) |
| 18  | Core, complete     | #32, #37, #148, #158, #50, #46, #48, #53, #159, #52, #44, #45, #54 | `npm run check 18` | `npm run dev` (its live part) |
| 19  | Releases           | #74, #109, #110, #73, #111, #112, #116, #117, #115, #118–#121, #139–#141 | `npm run check 19` | `npm run dev` (its live part) |
| 20  | The AI             | #160–#162, #122–#127, #130, #129, #131, #133, #144 | `npm run check 20` | `npm run dev` (its live part) |
| 21  | Shipping           | #70, #71, #68, #69, #79, #138, #142, #143, #154, #146 | `npm run check 21` | `npm run dev` (its live part) |

The apps run on http://localhost:5310; `npm run app live` serves the feed's build on 5311 beside the studio, and
`npm run app local` the feed's dev server there, its kit rebuilt as you save. From chapter 15 the studio's server keeps
libraries too: ask its API on 5310 (`/api/libraries`) as the chapter shows. From chapter 16 the studio is
`createStudioApp`, and its server mounts the modules your tree lists.

## Phase 0, around chapter 0

- **#1 Workspaces:** do it yourself. It's chapter 0.
- **#2 Vite and Vitest, #3 lint and hooks, #4 CI:** have the AI do each on its own branch and PR. Read the PR, answer
  its "Understand it" questions, then break it on purpose (a failing test, a lint error) and watch it catch the
  mistake.
- **#10 Conventions:** you decide the rules. The AI can help word them.
- **#5–#9 The checks:** later, once there's code to check. Do #5 and #6 after a few chapters, #8 after chapter 12, #7
  when modules arrive, and #9 any time.

## The end of the road

Chapter 21 is the last: the tutorial is complete through milestone 9. Its tests and every earlier one's green, you've
built Curlytail end to end, from a widget that's JSON drawn by a kit's components to a studio with modules, releases and
an AI, served from one Node process behind a password, an app's widgets checked from its own folder, and its packages
ready for npm.

For the tickets a chapter only tours, and for what comes after, each ticket's **Reference** and **Understand it**
sections are your guide:

1. Read the reference files.
2. Ask the AI to explain what's unclear.
3. Build it yourself, asking for hints rather than code.
4. Get the tests green, open a PR, and answer the questions.

Where to go next is in your repo's `docs/improvements.md`: its **Known gaps** (what doesn't work yet, each a ticket to
write) and its **Later** (what Curlytail grows into: contract tests from real releases, people with their own logins,
backups, `npm create curlytail`).
