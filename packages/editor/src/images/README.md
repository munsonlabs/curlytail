# editor/src/images

`ImagePicker.vue`: a picture's address, picked in pegboard's `ImagePicker` from the library's own images, or uploaded
there to pick, or removed: whatever plugin provides `images` keeps them (`images()`, `read()`, `add(files)` and
`remove(file)`, each image `{ name, url, file }`). With no such plugin there's no picker, only the address typed.
