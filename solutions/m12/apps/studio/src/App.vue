<script setup>
import { shallowRef } from 'vue'
import { CurlytailStudio } from '@curlytail/editor'
import { samples, storiesKit, widgets as published } from 'stories-kit'

// Kept here, as an app keeps its widgets: the editor hands back a new list with each edit.
const widgets = shallowRef(published)
</script>

<template>
  <CurlytailStudio v-model:widgets="widgets" :kit="storiesKit" :samples="samples" />
</template>

<style>
body {
  margin: 0;
}
</style>
