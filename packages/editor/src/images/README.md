# editor/src/images

`LibraryImagePicker.vue` is a picture's address, picked in pegboard's `ImagePicker` from the library's own images. An image
can be uploaded there to pick, or removed.

Whatever plugin provides `images` keeps them, with `images()`, `read()`, `add(files)` and `remove(file)`. Each image is
`{ name, url, file }`. With no such plugin there's no picker, only the address typed.
