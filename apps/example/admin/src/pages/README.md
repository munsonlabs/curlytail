# admin/src/pages

| File             | What it is                                                             |
| ---------------- | ---------------------------------------------------------------------- |
| `HomePage.vue`   | The admin's front: the Editor page and the studio                      |
| `EditorPage.vue` | Today's stories, and the library's pull quote in the editor's panel    |
| `StudioPage.vue` | The whole studio, embedded under `/studio/`, sending the admin's token |

**`StudioPage.vue`** makes the studio with `createStudioApp({ embedded: true, base: '/studio/' })` and mounts it in
its panel, under the admin's header. It unmounts it as the page is left, and makes it again on the way back.

It's the whole studio, not one `library`: the admin's library is made there, from its home.
