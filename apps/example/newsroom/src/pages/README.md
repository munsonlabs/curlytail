# newsroom/src/pages

| File             | What it is                                                                |
| ---------------- | ------------------------------------------------------------------------- |
| `HomePage.vue`   | The newsroom's front: the desk and the studio                             |
| `DeskPage.vue`   | Today's stories, and the library's pull quote in the editor's panel       |
| `StudioPage.vue` | The whole studio, embedded under `/studio/`, sending the newsroom's token |

**`StudioPage.vue`** makes the studio with `createStudioApp({ embedded: true, base: '/studio/' })` and mounts it in
its panel, under the newsroom's header. It unmounts it as the page is left, and makes it again on the way back.

It's the whole studio, not one `library`: the newsroom's library is made there, from its home.
