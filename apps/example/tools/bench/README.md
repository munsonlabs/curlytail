# apps/example/tools/bench

How fast the example app's widgets arrive and how much they move: the built app reading a library published live on a
studio on this machine, in Chromium as a phone on a slow connection.

```bash
npm run bench:example                      # from the repo's root: 5 readers on a slow phone, the median of each
npm run bench:example -- --save baseline   # kept in tools/bench/results/, which git ignores
npm run bench:example -- --against baseline --waterfall
```

| File           | What it is                                                                                    |
| -------------- | --------------------------------------------------------------------------------------------- |
| `bench.ts`     | The command: builds the app, starts the studio and the site, runs each reader, prints a table |
| `studio.ts`    | A studio on this machine with the example's widgets and layouts live                          |
| `site.ts`      | The built app served as its host serves it, its install naming that studio                    |
| `visit.ts`     | One reader: a first visit, a scroll down the timeline, then a next visit                      |
| `probe.ts`     | What runs in the page each frame: shifts, the first widget, a first screen with no skeleton   |
| `measures.ts`  | Layout shift as Web Vitals counts it, the requests waited on in a row, a median               |
| `waterfall.ts` | `--waterfall`: the first reader's visits as they happened                                     |

## Options

| Option        | What it does                                                                  |
| ------------- | ----------------------------------------------------------------------------- |
| `--runs 5`    | How many readers, each in an empty browser                                    |
| `--network`   | `slow` (Slow 4G and a CPU four times slower, as Lighthouse's phone) or `fast` |
| `--save name` | Keeps the medians and every run as `results/<name>.json`                      |
| `--against`   | Prints a saved run's medians beside this one's                                |
| `--waterfall` | Prints the first reader's requests, shifts and draws in time order            |
| `--no-build`  | Reads the app's `dist/` as it is                                              |

## What it measures

- **First widget** and **first screen drawn**: when a widget is first on screen, and when the screen holds a widget and
  no skeleton (`[data-skeleton]`, or anything `aria-busy`), in ms from the page being asked for.
- **Layout shift** as Web Vitals counts it: the worst run of shifts less than a second apart. Under 0.1 is good.
- **Requests in a row**: the longest run of requests before the first screen each asked only once the one before had
  answered. It's read from their times, so two that only happen to follow each other count too.
- **While scrolling** twelve screens down: how long a widget's skeleton was on screen, and how long the column saying
  more stories are coming (anything `aria-busy`) was.

## Changing it

- Nothing leaves the machine: every other host is unreachable, and the samples' pictures are the site's own, at the
  size each asks. Their tides are too, answered after 1.5 s, as a slow feed would be. Routing requests in Playwright instead would turn the browser's cache off, and the next visit with it.
- A widget, a skeleton and the timeline's busy column are found by their attributes, so a change to how they're drawn
  keeps them.
