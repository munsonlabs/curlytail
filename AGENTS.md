# Curlytail: a guide for agents

Curlytail is being built from nothing by its creator, ticket by ticket, to understand every part. Each ticket links the
files to study in the prototype it's rebuilt from, [`munsonlabs/curlytail-prototype`](https://github.com/munsonlabs/curlytail-prototype):
Curlytail follows its layout, names and conventions (`@curlytail/core`), but for three packages renamed since:

| In the prototype                                        | In Curlytail                                    |
| ------------------------------------------------------- | ----------------------------------------------- |
| `packages/studio` (`@curlytail/studio`)                 | `packages/editor` (`@curlytail/editor`)         |
| `packages/workspace` (`@curlytail/workspace`)           | `packages/studio` (`@curlytail/studio`)         |
| `packages/modules/app-builds` (`@curlytail/app-builds`) | `packages/modules/builds` (`@curlytail/builds`) |

## How to help

- **Teach, don't take over.** The person building this wants to understand it. Explain, give hints and point at the
  reference file to study; write code only when asked to, and then explain each part.
- **One ticket at a time.** Work from the ticket in hand: its goal, its reference, its "Done when" list. Don't
  build ahead of it.
- **Before merging,** the ticket's "Understand it" questions are answered in the pull request, in the builder's words.

## Where things are

| Folder                  | What it is                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `packages/`             | The foundation (`core`, `sdk`, `editor`) and the hosts (`server`, `studio`)          |
| `packages/modules/`     | Each feature a studio can leave out, a package each                                  |
| `packages/third-party/` | Packages that know nothing of Curlytail: pegboard, jsonpad, ghostwriter, sitereader  |
| `apps/`                 | What's deployed                                                                      |
| `examples/`             | Apps to read and test against                                                        |
| `buildtools/`           | The repo's checks (`check-*.mjs`, sharing `script.mjs`) and the type check's project |
| `docs/`                 | The docs site; `docs/modules.md` is the map `check-modules` writes                   |

Every package and every folder in a `src/` has a README: what it holds, and how its parts work together. A package's
README starts with its purpose in a line and has a table of its entries.

## Layers

Imports only point down:

- **Foundation** (`core`, `sdk`, `editor`) imports no host and no module.
- **A host** (`server`, `studio`) runs the modules it's given and names none.
- **A module** imports the foundation, never another module; it reaches another through a service.
- **Third-party** (`packages/third-party/`) knows nothing of Curlytail.

## Running and checking

```bash
npm install && npx vp config --no-agent  # the workspaces, and the hook that runs vp check --fix on what's staged (and leaves this file alone)
npx vp test                   # in a package: test/**/*.spec.js in happy-dom, test/browser/ in Chromium and WebKit
npx vp check                  # format, lint and types, the whole repo
npx vp run -r typecheck       # every package's types: Curlytail's JSDoc, the third-party packages' own
npm run checks                # what packages ship, that they name no app, how they link up
npx vp run verify             # everything CI runs, each step cached on what it reads
```

A package's tests read every other package from source (`packages/vite.source.js`), so nothing is built first.

## Rules

- **Secrets.** Never ask for one in chat, never type one, never write one to a file.
- **Confirm before** a deploy, a publish, a push, a force-push, or anything that deletes.
- **Commit in small steps,** one idea each: `type(scope): what it does now, in words`.
- **Docs follow code** in the same commit.
- **A changeset** (`npx changeset`) comes with a change to what a package ships, in the same commit; docs, tests
  and the playground need none (`.changeset/README.md`).

## How the code is written

- Code a beginner can follow: small functions that say what they do; a file is one idea, named for it.
- Names say what they hold. Comments only where code can't say it (a reason, a constraint).
- Plain JavaScript with JSDoc types, but for pegboard, which is TypeScript (its README). A programmer's mistake throws
  a sentence (`[curlytail] …`); anything a user or a file can get wrong is returned as problems, never thrown.
- Tests check behaviour through a package's entry, written as sentences. What needs a real browser is a spec in the
  package's `test/browser/`, mounted with `vitest-browser-vue`.
- A package's entry exports what something outside it imports, and nothing more.
- Styles are a component's own `<style scoped>`, on classes named for its parts (`library-card-foot`), not utility
  classes in the template.
