import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "An image's address picked from `images` (each `{ name, url, file? }`, an `ImageTile` each), or uploaded to pick: a small button opening them, for beside the field the address is typed in. The images are yours: `upload` hands over the files chosen and `remove` the image to take away, while `uploading` and `busy` say they're under way; `open` (`v-model:open`) is when to fetch them. On a phone, they come up in a sheet instead. Anything else given goes on its button.",
  props: {
    images: 'The images to pick from, each `{ name, url, file? }`; `file`, when there is one, is what tells them apart.',
    label: "The button's name and tip, and the sheet's title on a phone; the `imagePicker` label otherwise.",
    title: 'The heading over the images; the `imagePickerTitle` label otherwise.',
    accept: "Which files can be uploaded, as an input's `accept` (`.png,.svg`, `image/*`).",
    uploading: 'Shows the Upload button spinning while what was chosen uploads.',
    busy: "Holds back each image's remove button while one is being taken away.",
    empty: 'What it says when there are no images yet; the `imagePickerEmpty` label otherwise.',
    ui: 'Classes for its parts: `base` its button (a `BaseButton`), `content` what it opens (`data-sheet` in a sheet), `head`, `title`, `grid`, `item` (each `ImageTile`), `empty`.',
  },
  models: { modelValue: "The address picked: one of `images`' `url`s, or any other.", open: 'Whether its popover (or sheet) is open.' },
  cssVariables: {
    '--image-picker-content-width': 'How wide its popover is.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ImagePicker, type PickedImage } from '@munsonlabs/pegboard'

const address = ref('')
const images = ref<PickedImage[]>([{ name: 'logo.svg', url: '/logo.svg' }])
const upload = (files: File[]) => {
  images.value.push(...files.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })))
}
</script>

<template>
  <ImagePicker v-model="address" :images="images" accept="image/*" @upload="upload" />
</template>`,
}
