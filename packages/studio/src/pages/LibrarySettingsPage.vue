<script setup lang="ts">
import { useRoute } from 'vue-router'
import { AppPage, ModuleParts } from '@curlytail/editor'

const library = String(useRoute().params.library)
</script>

<template>
  <AppPage title="Settings" description="What this library is set up with, as each module keeps it.">
    <ModuleParts place="library-settings" :library="library" />
  </AppPage>
</template>
