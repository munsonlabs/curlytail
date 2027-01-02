<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { createStudioApp } from '@curlytail/studio'
import { modules } from '../modules'
import { useAdmin } from '../admin'

const { api, signIn } = useAdmin()
const panel = useTemplateRef<HTMLElement>('panel')

// Under /studio/ of the admin's address, sending the admin's token; refused, the admin signs in again.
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
