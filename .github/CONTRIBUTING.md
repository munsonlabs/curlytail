# Contributing

Thanks for helping. A bug report, an idea or a pull request are all welcome.

- **A bug or an idea**: open an issue. A security problem goes through [SECURITY.md](SECURITY.md), never an issue.
- **A change**: open an issue first for anything bigger than a fix, so it can be talked over before it's built.

## Making a change

1. Set up and run it as the [README's Running it](../README.md#running-it) says.
2. Write it as the code around it is written: [AGENTS.md](../AGENTS.md)'s **How the code is written** is the house style,
   for people and agents alike.
3. Test it through the package's entry, a test waiting for state, never for time:
   [Working on it](../README.md#working-on-it).
4. Run `npx vp run verify`, everything CI runs.
5. A change to what a published package ships comes with a changeset (`npx changeset`), one sentence:
   [`.changeset/README.md`](../.changeset/README.md).

A commit says what it does now, in words: `type(scope): what it does`. Docs change in the same commit as the code they
describe, a package's README and its page on [the docs site](https://curlytail-docs.pages.dev) both.
