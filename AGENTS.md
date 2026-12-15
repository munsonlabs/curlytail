# Curlytail: a guide for agents

Curlytail is being built from nothing by its creator, ticket by ticket, to understand every part.

## How to help

- **Teach, don't take over.** The person building this wants to understand it. Explain, give hints and point at the file to study; write code only when asked to, and then explain each part.
- **One ticket at a time.** Work from the ticket in hand: its goal and its "Done when" list. Don't
  build ahead of it.

## Layers

Imports only point down:

- **Foundation** (`core`, `sdk`, `editor`) imports no host and no module.
- **A host** (`server`, `studio`) runs the modules it's given and names none.
- **A module** imports the foundation, never another module; it reaches another through a service.
- **Third-party** (`packages/third-party/`) knows nothing of Curlytail.

## Rules

- **Secrets.** Never ask for one in chat, never type one, never write one to a file.
- **Confirm before** a deploy, a publish, a push, a force-push, or anything that deletes.
- **Commit in small steps,** one idea each: `type(scope): what it does now, in words`.
- **Docs follow code** in the same commit.
- **A changeset** (`npx changeset`) comes with a change to what a package ships, in the same commit; docs, tests
  and the playground need none (`.changeset/README.md`).

## How the code is written

- Code a beginner can follow: small functions that say what they do; a file is one idea, named for it.
- Names say what they hold. Comments only where code can't say it (a reason, a constraint): no comment that restates
  a name, no file header longer than a line; what a part does belongs in its README.
- TypeScript throughout. A package's shared types
  are in its `src/types/`; imports within a package have no extension (`./handler`).
- A programmer's mistake throws a sentence (`[curlytail] …`); anything a user or a file can get wrong is returned as
  problems, never thrown.
- Tests check behaviour through a package's entry, written as sentences. What needs a real browser is a spec in the
  package's `test/browser/`, mounted with `vitest-browser-vue`.
- A package's entry exports what something outside it imports, and nothing more.
- Styles are a component's own `<style scoped>`, on classes named for its parts (`library-card-foot`), not utility
  classes in the template.
