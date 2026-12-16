<script setup lang="ts">
import { BaseEmpty } from '@curlytail/pegboard'
import { AppPage } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'

const { branding } = useHost()
</script>

<template>
  <AppPage :title="branding.name.value">
    <BaseEmpty icon="i-lucide-map" title="Nothing here yet" description="Open a library’s widgets at /edit/<library>." />
  </AppPage>
</template>
