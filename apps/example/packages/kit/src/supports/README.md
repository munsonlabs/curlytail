# kit/src/supports

What each kit can draw, as JSON (`kitManifest`). `current.json` is the example's kit's, `story-page.json` is the
story page's and `clips.json` the clips'.

The build works out its own from the kits themselves (`studio/kit.json`, `webviews/story-page/kit.json`), and a studio
checks a release against those. These files are kept by the kit's tests: `test/supports.spec.ts` writes them again, and
fails when they've changed. So a change to what the kit can draw shows in a diff, beside the change that made it.
