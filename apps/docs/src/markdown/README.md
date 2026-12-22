# docs/src/markdown

The site's own components a page's Markdown names, each by its file's name: `:landing-hero` is `LandingHero.vue`. A
page naming one that isn't here fails the build. The home page (`content/index.md`) is made of them, each drawn with
pegboard's parts.

| File                  | What it is                                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `LandingHero.vue`     | The home page's `PageHero` beside the phone, its two ways in, and the four places to start           |
| `LandingPhone.vue`    | The live example app in pegboard's 3D phone, its picture until the app has loaded                    |
| `LandingWidget.vue`   | A recipe card drawn live by `<Widget>`, switched by width and scheme, or its JSON in its place       |
| `LandingSteps.vue`    | How it works: four steps in a list, and the chosen one beside it, the recipe card live first         |
| `LandingPackages.vue` | A card for each package, a row when wide: what it's for, its install line to copy, a link to its tab |
| `LandingStart.vue`    | The closing call: start in five minutes, with Install and GitHub                                     |
| `LandingSection.vue`  | A section of the home page: what it is, its title and a line under it                                |
| `LandingCard.vue`     | A card of a `CardGrid`, a link when it goes somewhere                                                |

**`LandingPhone.vue`** shows the app only once it can draw. Its install names a studio, and that studio's index of the
library has to answer; until then, and until the frame has loaded, its screen is a quiet skeleton of a feed. Its zoom is fixed, so
the built page draws it at the size it keeps, and it spins in again when it's first scrolled to.

**`LandingSteps.vue`** keeps every step's panel in one grid cell, so the tallest sets the height and switching moves
nothing; only the chosen one is visible. Narrower, its list is a segmented row above the panel. Without a script, every
step shows, one under another, each with its title.
