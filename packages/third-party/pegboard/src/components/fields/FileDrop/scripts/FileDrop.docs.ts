import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Files dropped on it, or chosen with its button: `files` with what came (as an array), only those `accept` allows. `accept` is as an input's (`.png,.svg`, `image/*`); `multiple` takes more than one. While it's `busy` (uploading what came, say) it shows a spinner and `busyLabel`, and takes nothing more. Its slot is drawn in place of its icon and label, for a card of its own; `description` is a line beneath, saying what it takes.",
  props: {
    label: 'What it says before its button: the `fileDropLabel` label unless said.',
    button: 'What its button says: the `fileDropChoose` label unless said.',
    accept: "Which files it takes, as an input's `accept` (`.png,.svg`, `image/*`); any when left empty.",
    multiple: 'Takes more than one file at a time; otherwise only the first.',
    description: 'A line beneath, saying what it takes (`SVG or PNG, up to 2 MB`).',
    disabled: 'Takes no files, dropped or chosen.',
    busy: "Shows a spinner and `busyLabel` in place of its button, and takes no files until it's done.",
    busyLabel: "What it says while it's busy: the `fileDropBusy` label unless said.",
    ui: 'Classes for its parts: `root` the box, `icon` its icon, `label` what it says, `button` its button, `busy` what it says while busy, `spinner` its spinner, `description` the line beneath.',
  },
  slots: { default: 'In place of its icon and label: a card of its own.' },
  howItWorks: [
    'A box that listens for `dragover`, `dragleave` and `drop`, plus a hidden `<input type="file">` that its button clicks.',
    '`dragover` is cancelled (`.prevent`), which is what tells the browser this box accepts a drop; it also lights the box up.',
    'Dropped or chosen, the files go through one filter: each rule in `accept` is an extension (`.svg`), a family (`image/*`) or an exact type.',
    'Without `multiple`, only the first is kept. The input is cleared after each choice, so choosing the same file again still counts.',
    "Disabled, the box is a group marked `aria-disabled`, so what it says is read, and checked, as a disabled control's.",
  ],
  tryIt: 'Drop images on the box, or choose some.',
  usage: `<script setup lang="ts">
import { FileDrop } from '@munsonlabs/pegboard'

const take = (files: File[]) => console.log(files.map((file) => file.name))
</script>

<template>
  <FileDrop accept="image/*" multiple label="Drop images here, or" @files="take" />
</template>`,
}
