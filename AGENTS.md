# Curlytail: a guide for agents

Curlytail is being built from nothing by its creator, ticket by ticket, to understand every part.

## How to help

- **Explain what you change.** The person building this wants to understand every part: say what changed and why, and point at the file to study.
- **One ticket at a time.** Work from the ticket in hand: its goal and its "Done when" list. Don't
  build ahead of it.

## Where things are

| Folder              | What it is                                                                                                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/`         | The foundation (`core`, `sdk`, `editor`), the hosts (`server`, `studio`), `pegboard`, the UI kit, `ai-cli`, the AI's command, and `shipkit`, the repo's Vite and TypeScript configs |
| `packages/modules/` | Each feature a studio can leave out, a package each                                                                                                                                 |
| `apps/`             | What's deployed: the studio, its API, `apps/docs`, the docs site, and `apps/example`, the example app                                                                               |
| `buildtools/`       | The repo's own scripts: its checks, publishing, deploying and brand marks, a folder each, each with a README                                                                        |

What's next is [the project board](https://github.com/orgs/munsonlabs/projects/1). `buildtools/checks/modules.md` is
the map `buildtools/checks/modules.ts` writes. The brand's marks are in `buildtools/brand/marks/`.

Every package and every folder in a `src/` has a README: what it holds, and how its parts work together. A package's
README starts with its purpose in a line and has a table of its entries.

## Layers

Imports only point down:

- **Foundation** (`core`, `sdk`, `editor`) imports no host and no module.
- **A host** (`server`, `studio`) runs the modules it's given and names none.
- **A module** imports the foundation, never another module; it reaches another through a service.
- **Pegboard** (`packages/pegboard`), the UI kit, imports nothing of Curlytail; only what draws (the editor, the studio,
  a module) imports it.
- **The published studio** (`packages/studio/bundle/`) only re-exports the editor, the server and each module as
  entries of `@curlytail/studio`, so it may import any package. `apps/studio`, `apps/api` and `apps/example` import
  only its entries and its peers.
- **The AI's command** (`packages/ai-cli`) is published as one bundle, so it may import the foundation and the modules
  it runs.

## Running and checking

```bash
npm install && npx vp config --no-agent  # the workspaces, and the hook that runs vp check --fix on what's staged (and leaves this file alone)
npx vp exec playwright install chromium webkit  # the browsers test/browser/ runs in
npx vp test                   # in a package: test/**/*.spec.ts in happy-dom, test/browser/ in Chromium and WebKit
npx vp check                  # format, lint and types, the whole repo
npx vp run -r typecheck       # every package's types, each by its own tsconfig
npm run test:buildtools       # the build tools' tests, from the root, as they read the repo's files from there
npm run typecheck:buildtools  # the build tools' types
npm run checks                # the studio package's entries, that packages name no app, how they link up, READMEs' lengths and docs links
npx vp run verify             # everything CI runs, each step cached on what it reads
```

A package's tests read every other package from source (its `workspace-source` entries, through shipkit's configs),
so nothing is built first.

## Rules

- **Secrets.** Never ask for one in chat, never type one, never write one to a file.
- **Confirm before** a deploy, a publish, a push, a force-push, or anything that deletes.
- **Commit in small steps,** one idea each: `type(scope): what it does now, in words`, ending `(#N)` when it's a ticket's.
- **Docs follow code** in the same commit.
- **A changeset** (`npx changeset`), one sentence, comes with a change to what a published package (core, sdk,
  pegboard, studio, ai-cli) ships, in the same commit. The studio carries the editor, the server and the modules, so a
  change to one is the studio's; docs, tests and the playground need none (`.changeset/README.md`).

## How the code is written

- Code a beginner can follow: small functions that say what they do; a file is one idea, named for it.
- A project people of every skill level can maintain: few ideas, each with one name used everywhere, and short call
  chains, so a newcomer can find where something lives, follow it end to end and change it without knowing the rest.
- Names say what they hold. Comments only where code can't say it (a reason, a constraint): no comment that restates
  a name, no file header longer than a line; what a part does belongs in its README.
- A README is a reference, skimmed: its purpose in a line, a table of its entries or files, and what someone changing
  that code must know. How to use it is a page of the docs site, linked in a line.
- A table cell says what something is in one plain line, 120 characters at most. Write plain sentences, not clipped
  phrases or chains of colons and semicolons.
- A paragraph, in a README or a docs page, is about 3 lines; longer becomes a list, a table or a heading.
  `buildtools/checks/readmes.ts` fails a cell over 120 characters, a paragraph over 480, or a link to a docs page that
  isn't there.
- TypeScript throughout. A package's shared types are in its `src/types/`; imports within a package have no extension
  (`./handler`), but `buildtools/`, which Node runs as it is, writes `.ts`.
- A programmer's mistake throws a sentence (`[curlytail] …`); anything a user or a file can get wrong is returned as
  problems, never thrown.
- Tests check behaviour through a package's entry, written as sentences. Logic with no way in through the entry (a pure
  helper, a timer, an upgrade step) may be tested directly, rather than exported for a test. What needs a real browser
  is a spec in the package's `test/browser/`, mounted with `vitest-browser-vue`. A test waits for state, never for
  time (the root README's Working on it).
- Code, tests and docs name no real app, publisher or person: `example.com`, and names made up for the test. An
  address a package needs is an option; `buildtools/checks/agnostic.ts` catches one written in.
- A package's entry exports what something outside it imports, and nothing more.
- Styles are a component's own `<style scoped>`, on classes named for its parts (`library-card-foot`), not utility
  classes in the template. Core's blocks are the exception: their CSS is global, on `w-` classes (`w-stack`), and ships
  as one `style.css` an app imports.
