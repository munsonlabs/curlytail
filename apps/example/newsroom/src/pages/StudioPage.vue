<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { createStudioApp } from '@curlytail/studio'
import { modules } from '../modules'
import { useNewsroom } from '../newsroom'

const { api, signIn } = useNewsroom()
const panel = useTemplateRef<HTMLElement>('panel')

// Under /studio/ of the newsroom's address, sending the newsroom's token; refused, the newsroom signs in again.
const studio = createStudioApp({
  embedded: true,
  base: '/studio/',
  modules,
  server: api,
  headers: signIn.headers,
  unauthorized: () => void signIn.signIn(location.pathname),
})
onMounted(() => studio.mount(panel.value!))
onBeforeUnmount(() => studio.unmount())
</script>

<template>
  <div ref="panel" class="studio-panel" />
</template>

<style scoped>
.studio-panel {
  height: 100%;
}
</style>
