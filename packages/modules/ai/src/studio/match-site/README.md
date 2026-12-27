# ai/src/studio/match-site

| File             | What it is                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------- |
| `MatchSite.vue`  | Match a website, in the Theme tab: a site's look put onto the theme, with its runs' thread           |
| `useSiteLook.ts` | `useSiteLook`: the look asked for through `useGenerated`, set at once, then kept or discarded        |
| `siteTokens.ts`  | `SITE_TOKENS`, what a site's CSS can say of a widget's look; `siteAddress`, an address as it's typed |

**`useSiteLook.ts`** asks for the site's look as the kit's tokens (`/api/theme`) and puts it onto the theme the tab is
on. The site's font files are kept with the library. Discard puts the look back as it was: the library's look has no
undo of its own, and a widget's goes through the editor's `apply`.

**`siteTokens.ts`.** A site's CSS can give a widget's colours, two fonts and corners.
