# kit/src/supports

What each kit can draw, as JSON (`kitManifest`): `current.json` the example's kit's, `story-page.json` the story page's.
The build works out its own from the kits themselves (`studio/kit.json`, `webviews/story-page/kit.json`), and a studio
checks a release against those; these are kept by the kit's tests (`test/supports.spec.ts` writes them again, and fails
when they've changed), so a change to what the kit can draw shows in a diff, beside the change that made it.
